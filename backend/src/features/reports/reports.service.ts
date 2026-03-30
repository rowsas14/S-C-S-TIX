import { prisma } from '@/shared/prisma/client';

export class ReportsService {
  /**
   * Get sales summary for a date range
   */
  static async getSalesSummary(startDate: Date, endDate: Date, outletIds?: number[]) {
    const where: any = {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (outletIds && outletIds.length > 0) {
      where.outletId = { in: outletIds };
    }

    const summary = await prisma.sale.aggregate({
      where,
      _sum: {
        total: true,
        tax: true,
      },
      _count: {
        id: true,
      },
    });

    return {
      totalRevenue: Number(summary._sum?.total) || 0,
      totalTax: Number(summary._sum?.tax) || 0,
      orderCount: summary._count?.id || 0,
    };
  }

  /**
   * Get top selling products
   */
  static async getTopProducts(limit: number = 5, outletIds?: number[]) {
    const where: any = {};
    if (outletIds && outletIds.length > 0) {
      where.sale = { outletId: { in: outletIds } };
    }

    // We use SaleLine for top products
    const topItems = await prisma.saleLine.groupBy({
      by: ['productId'],
      where,
      _sum: {
        qty: true,
        lineTotal: true,
      },
      orderBy: {
        _sum: {
          qty: 'desc',
        },
      },
      take: limit,
    });

    // Fetch product names for these IDs
    const productIds = topItems.map(item => item.productId).filter((id): id is number => id !== null);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true }
    });

    return topItems.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        name: product?.name || 'Unknown Product',
        quantity: Number(item._sum.qty) || 0,
        revenue: Number(item._sum.lineTotal) || 0,
      };
    });
  }

  /**
   * Get inventory valuation summary
   */
  static async getInventoryValuation(outletIds?: number[]) {
    const products = await prisma.product.findMany({
      include: {
        inventory: {
          where: outletIds ? { outletId: { in: outletIds } } : undefined
        },
        variants: {
          include: {
            inventory: {
              where: outletIds ? { outletId: { in: outletIds } } : undefined
            }
          }
        }
      }
    });

    let totalValue = 0;
    let totalItems = 0;

    products.forEach(p => {
      // Net valuation only for selected outlets
      if (p.variants.length === 0) {
        const qty = p.inventory.reduce((sum, i) => sum + Number(i.qtyOnHand), 0);
        totalValue += qty * Number(p.retailPrice);
        totalItems += qty;
      } else {
        p.variants.forEach(v => {
          const qty = v.inventory.reduce((sum, i) => sum + Number(i.qtyOnHand), 0);
          totalValue += qty * Number(v.retailPrice || p.retailPrice);
          totalItems += qty;
        });
      }
    });

    return { totalValue, totalItems };
  }

  /**
   * Get recent transactions with details
   */
  static async getRecentTransactions(limit: number = 10, outletIds?: number[]) {
    const where: any = {};
    if (outletIds && outletIds.length > 0) {
      where.outletId = { in: outletIds };
    }

    return prisma.sale.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        lines: {
          include: {
             product: { select: { name: true } },
             variant: { select: { variantName: true } }
          }
        },
        payments: true,
      }
    });
  }

  /**
   * P0: Get Unified Master Dashboard Payload for the single API call.
   */
  static async getMasterDashboardPayload(outletIds?: number[]) {
    // 1. Core Metrics
    const whereOutlet = outletIds && outletIds.length > 0 ? { outletId: { in: outletIds } } : {};
    
    const [totalProducts, totalReturns, salesSum] = await Promise.all([
      prisma.product.count(), // Total catalogue size is global
      prisma.return.count({ where: whereOutlet }),
      prisma.sale.aggregate({
        where: whereOutlet,
        _sum: { total: true },
        _count: { id: true }
      })
    ]);

    const totalSales = salesSum._count.id;
    const totalIncome = Number(salesSum._sum.total) || 0;

    // 2. Bar Chart Data (Last 6 Months grouping in JS logic safely)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0,0,0,0);

    const recentSales = await prisma.sale.findMany({
      where: { ...whereOutlet, createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true, total: true }
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = new Map<string, number>();
    
    // Seed the map strictly to guarantee month order
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      monthlyMap.set(monthNames[d.getMonth()], 0);
    }

    recentSales.forEach(sale => {
      const m = monthNames[sale.createdAt.getMonth()];
      if (monthlyMap.has(m)) {
        monthlyMap.set(m, monthlyMap.get(m)! + Number(sale.total) / 1000); // Displaying in thousands (k)
      }
    });

    const barDataRaw = Array.from(monthlyMap.entries()).map(([month, revenue]) => ({
      month,
      actualRevenue: Math.round(revenue),
      revenue: 0,
      total: 100
    }));

    const maxRev = Math.max(...barDataRaw.map(d => d.actualRevenue), 1);
    const barData = barDataRaw.map(d => ({
       ...d,
       revenue: Math.round((d.actualRevenue / maxRev) * 100) || 0
    }));

    // 3. Top Categories (Pie Chart)
    const saleLines = await prisma.saleLine.findMany({
      where: outletIds && outletIds.length > 0 ? { sale: { outletId: { in: outletIds } } } : {},
      include: { product: { include: { category: true } } },
      take: 5000 // Sample size for performance
    });

    const catMap = new Map<string, number>();
    let totalCatRevenue = 0;
    saleLines.forEach(line => {
       const catName = line.product?.category?.name || 'Uncategorized';
       const rev = Number(line.lineTotal);
       catMap.set(catName, (catMap.get(catName) || 0) + rev);
       totalCatRevenue += rev;
    });

    const topCategories = Array.from(catMap.entries())
      .sort((a,b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, rev]) => ({
         name,
         percentage: totalCatRevenue > 0 ? Math.round((rev / totalCatRevenue) * 100) : 0,
         value: rev
      }));

    // 4. Top Products Table
    const topProductsRaw = await ReportsService.getTopProducts(3, outletIds);
    const topProductNames = topProductsRaw.map(p => p.name);
    
    const productsInfo = await prisma.product.findMany({
       where: { name: { in: topProductNames } },
       include: { inventory: { where: outletIds && outletIds.length > 0 ? { outletId: { in: outletIds } } : {} } }
    });

    const topProducts = topProductsRaw.map(p => {
       const info = productsInfo.find(info => info.name === p.name);
       const stock = info?.inventory.reduce((sum, i) => sum + Number(i.qtyOnHand), 0) || 0;
       return {
          name: p.name,
          stock,
          price: `$${(p.revenue / (p.quantity || 1)).toFixed(2)}`,
          sales: p.quantity,
          earnings: `$${p.revenue.toLocaleString()}`
       };
    });

    // 5. Recent Activity Feed
    const recentTxRaw = await ReportsService.getRecentTransactions(4, outletIds);
    const recentActivity = recentTxRaw.map((tx, idx) => ({
      id: tx.id,
      type: 'Order',
      text: `Order #${tx.saleRef}`,
      subtext: `Total: $${Number(tx.total).toFixed(2)} • ${tx.createdAt.toLocaleDateString()}`,
      status: tx.status === 'completed' ? 'Completed' : 'Pending',
      color: tx.status === 'completed' ? 'blue' : 'orange'
    }));

    // Complete Unified Payload
    return {
      metrics: {
        totalProducts,
        totalSales,
        totalIncome: `$${totalIncome.toLocaleString()}`,
        totalReturns
      },
      barData,
      topCategories,
      topProducts,
      recentActivity
    };
  }
}
