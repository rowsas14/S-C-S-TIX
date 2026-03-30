import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

declare var process: { exit: (code?: number) => never };

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Expanded Database Seeding ---');

  // 0. Clear existing data
  console.log('Clearing existing data...');
  const tables = [
    'AuditLog', 'Receipt', 'ExchangePayment', 'ExchangeLine', 'Exchange',
    'ReturnPayment', 'ReturnLine', 'Return', 'SalePayment', 'SaleLine',
    'SaleDiscount', 'Sale', 'CashMovement', 'TillSession', 'Till',
    'StocktakeLine', 'Stocktake', 'StockTransfer', 'StockMovement',
    'Inventory', 'ProductBarcode', 'ProductVariant', 'OutletPricing',
    'Promotion', 'Product', 'Category', 'UserOutlet', 'User',
    'Outlet', 'Venue', 'VatRate', 'RolePermission', 'Permission'
  ];

  // We loop manually to ensure order if necessary, though deleteMany is generally safe for leaf nodes
  // Correct reverse order:
  const orderedTables = [
    'auditLog', 'receipt', 'exchangePayment', 'exchangeLine', 'exchange',
    'returnPayment', 'returnLine', 'return', 'salePayment', 'saleLine',
    'saleDiscount', 'sale', 'cashMovement', 'tillSession', 'till',
    'stocktakeLine', 'stocktake', 'stockTransfer', 'stockMovement',
    'inventory', 'productBarcode', 'productVariant', 'outletPricing',
    'promotion', 'product', 'category', 'userOutlet', 'user',
    'outlet', 'venue', 'vatRate', 'rolePermission', 'permission'
  ];

  for (const table of orderedTables) {
    try {
      await (prisma as any)[table].deleteMany();
    } catch (e) {
      console.log(`Note: Could not clear table ${table}`);
    }
  }

  // 1. Roles
  console.log('Seeding roles...');
  const roles = [
    { name: 'super_admin', description: 'Full system control' },
    { name: 'supervisor', description: 'Outlet operations and cash management' },
    { name: 'cashier', description: 'Sales and returns' },
    { name: 'inventory_manager', description: 'Stock control and transfers' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  const roleMap: any = {};
  const allRoles = await prisma.role.findMany();
  allRoles.forEach(r => roleMap[r.name] = r.id);

  // 2. Permissions
  console.log('Seeding permissions...');
  const modules = ['sales', 'inventory', 'products', 'reports', 'users', 'tills', 'settings'];
  const actions = ['view', 'create', 'update', 'delete', 'manage'];
  
  for (const m of modules) {
    for (const a of actions) {
      const perm = await prisma.permission.create({
        data: { module: m, action: a, description: `${a} ${m}` }
      });
      // Link to super_admin
      await prisma.rolePermission.create({
        data: { roleId: roleMap['super_admin'], permissionId: perm.id }
      });
      // Link to supervisor for most modules
      if (m !== 'users' && m !== 'settings') {
        await prisma.rolePermission.create({
          data: { roleId: roleMap['supervisor'], permissionId: perm.id }
        });
      }
    }
  }

  // 3. VAT Rates
  console.log('Seeding VAT rates...');
  const vatRates = [
    { name: 'Standard Rate (20%)', ratePercent: 20.00 },
    { name: 'Reduced Rate (5%)', ratePercent: 5.00 },
    { name: 'Zero Rate (0%)', ratePercent: 0.00 },
    { name: 'Exempt', ratePercent: 0.00 },
    { name: 'Luxury Tax (25%)', ratePercent: 25.00 },
  ];

  for (const rate of vatRates) {
    await prisma.vatRate.create({ data: rate });
  }
  const allVats = await prisma.vatRate.findMany();

  // 4. Venue & Outlets
  console.log('Seeding venue and 5 outlets...');
  const venue = await prisma.venue.create({
    data: {
      name: 'Global Emporium Mall',
      address: '100 Prosperity Way',
      city: 'Metropolis',
      country: 'World',
      status: 'active'
    }
  });

  const outlets = [];
  const outletNames = ['North Wing Boutique', 'South Plaza Store', 'East Gate Hub', 'West Side Annex', 'Central Atrium'];
  for (const name of outletNames) {
    const o = await prisma.outlet.create({
      data: {
        name,
        venueId: venue.id,
        type: 'shop',
        status: 'active'
      }
    });
    outlets.push(o);
  }

  // 5. Users (Dedicated per outlet)
  console.log('Seeding 16 unique users...');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  // 1 Super Admin (Full Access)
  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@epos.com',
      name: 'Master Admin',
      passwordHash: hashedPassword,
      roleId: roleMap['super_admin'],
      status: 'active'
    }
  });
  for (const o of outlets) {
    await prisma.userOutlet.create({ data: { userId: superAdmin.id, outletId: o.id } });
  }

  // 1 Manager and 2 Cashiers per outlet
  for (let i = 0; i < outlets.length; i++) {
    const o = outlets[i];
    const prefix = o.name.split(' ')[0].toLowerCase();
    
    // Manager
    const mgr = await prisma.user.create({
      data: {
        email: `${prefix}.mgr@epos.com`,
        name: `${o.name} Manager`,
        passwordHash: hashedPassword,
        roleId: roleMap['supervisor'],
        status: 'active'
      }
    });
    await prisma.userOutlet.create({ data: { userId: mgr.id, outletId: o.id } });

    // Cashiers
    for (let c = 1; c <= 2; c++) {
      const cashier = await prisma.user.create({
        data: {
          email: `${prefix}.cashier${c}@epos.com`,
          name: `${o.name} Cashier ${c}`,
          passwordHash: hashedPassword,
          roleId: roleMap['cashier'],
          status: 'active'
        }
      });
      await prisma.userOutlet.create({ data: { userId: cashier.id, outletId: o.id } });
    }
  }

  // 6. Categories (10+)
  console.log('Seeding 12 categories...');
  const categoriesData = [
    'Electronics', 'Apparel', 'Footwear', 'Accessories', 
    'Home Decor', 'Kitchenware', 'Stationery', 'Books',
    'Beauty', 'Toys', 'Health', 'Sports'
  ];
  const categories = [];
  for (const name of categoriesData) {
    const c = await prisma.category.create({ data: { name } });
    categories.push(c);
  }

  // 7. Products (40+)
  console.log('Seeding 40+ products with variants...');
  const productTemplates = [
    { name: 'Smartphone Alpha', cat: 'Electronics', price: 699, vat: 0, variants: ['128GB', '256GB'] },
    { name: 'Laptop Pro 14', cat: 'Electronics', price: 1299, vat: 0, variants: ['8GB RAM', '16GB RAM'] },
    { name: 'Noise-Cancelling Headphones', cat: 'Electronics', price: 299, vat: 0, variants: ['Black', 'Silver'] },
    { name: 'Smart Watch Gen 5', cat: 'Electronics', price: 199, vat: 0, variants: ['Sport', 'Leather'] },
    { name: '4K LED Monitor 27"', cat: 'Electronics', price: 349, vat: 0, variants: [] },
    
    { name: 'Leather Jacket', cat: 'Apparel', price: 150, vat: 0, variants: ['S', 'M', 'L', 'XL'] },
    { name: 'Denim Jeans', cat: 'Apparel', price: 60, vat: 0, variants: ['30/32', '32/32', '34/32'] },
    { name: 'Silk Scarf', cat: 'Apparel', price: 45, vat: 1, variants: ['Red', 'Blue', 'Gold'] },
    { name: 'Woolen Sweater', cat: 'Apparel', price: 85, vat: 0, variants: ['S', 'M', 'L'] },
    
    { name: 'Running Shoes X', cat: 'Footwear', price: 120, vat: 0, variants: ['7', '8', '9', '10', '11'] },
    { name: 'Casual Sneakers', cat: 'Footwear', price: 80, vat: 0, variants: ['White', 'Black'] },
    { name: 'Leather Boots', cat: 'Footwear', price: 200, vat: 0, variants: ['Tan', 'Dark Brown'] },
    
    { name: 'Canvas Backpack', cat: 'Accessories', price: 55, vat: 0, variants: ['Grey', 'Navy'] },
    { name: 'Aviator Sunglasses', cat: 'Accessories', price: 130, vat: 0, variants: [] },
    { name: 'Minimalist Wallet', cat: 'Accessories', price: 35, vat: 1, variants: [] },
    
    { name: 'Ceramic Vase', cat: 'Home Decor', price: 40, vat: 1, variants: ['Floral', 'Abstract'] },
    { name: 'Soy Scented Candle', cat: 'Home Decor', price: 18, vat: 1, variants: ['Lavender', 'Vanilla'] },
    { name: 'Cotton Throw Pillow', cat: 'Home Decor', price: 25, vat: 1, variants: ['Solid', 'Patterned'] },
    { name: 'Wall Clock Modern', cat: 'Home Decor', price: 65, vat: 0, variants: [] },
    
    { name: 'Stainless Steel Pan', cat: 'Kitchenware', price: 75, vat: 0, variants: ['20cm', '24cm', '28cm'] },
    { name: 'Chef\'s Knife Set', cat: 'Kitchenware', price: 110, vat: 0, variants: [] },
    { name: 'Electric Kettle', cat: 'Kitchenware', price: 45, vat: 0, variants: [] },
    { name: 'Ceramic Dinner Set', cat: 'Kitchenware', price: 90, vat: 1, variants: ['16-piece', '24-piece'] },
    
    { name: 'Hardcover Notebook', cat: 'Stationery', price: 15, vat: 1, variants: ['Ruled', 'Grid'] },
    { name: 'Fountain Pen Classic', cat: 'Stationery', price: 50, vat: 1, variants: [] },
    { name: 'Desk Organizer', cat: 'Stationery', price: 30, vat: 1, variants: [] },
    
    { name: 'Mystery Novel', cat: 'Books', price: 20, vat: 2, variants: [] },
    { name: 'Cookbook Mastery', cat: 'Books', price: 35, vat: 2, variants: [] },
    { name: 'History of Art', cat: 'Books', price: 45, vat: 2, variants: [] },
    
    { name: 'Face Moisturizer', cat: 'Beauty', price: 28, vat: 0, variants: ['50ml', '100ml'] },
    { name: 'Hair Serum Shine', cat: 'Beauty', price: 32, vat: 0, variants: [] },
    { name: 'Makeup Brush Set', cat: 'Beauty', price: 40, vat: 0, variants: [] },
    
    { name: 'Building Blocks Set', cat: 'Toys', price: 60, vat: 0, variants: [] },
    { name: 'RC Racing Car', cat: 'Toys', price: 85, vat: 0, variants: [] },
    { name: 'Plush Teddy Bear', cat: 'Toys', price: 25, vat: 1, variants: ['Small', 'Large'] },
    
    { name: 'Multi-Vitamins', cat: 'Health', price: 22, vat: 3, variants: [] },
    { name: 'First Aid Kit Pack', cat: 'Health', price: 40, vat: 3, variants: [] },
    
    { name: 'Yoga Mat Non-Slip', cat: 'Sports', price: 35, vat: 0, variants: [] },
    { name: 'Adjustable Dumbbells', cat: 'Sports', price: 150, vat: 0, variants: [] },
    { name: 'Tennis Racket Pro', cat: 'Sports', price: 180, vat: 0, variants: [] },
    { name: 'Basketball Official', cat: 'Sports', price: 30, vat: 0, variants: [] }
  ];

  for (let i = 0; i < productTemplates.length; i++) {
    const t = productTemplates[i];
    const category = categories.find(c => c.name === t.cat);
    const vatRate = allVats[t.vat];
    const skuBase = t.name.split(' ').map(w => w[0]).join('').toUpperCase() + (i + 1);

    try {
      const product = await prisma.product.create({
        data: {
          sku: skuBase,
          name: t.name,
          categoryId: category?.id,
          retailPrice: t.price,
          costPrice: t.price * 0.6,
          vatRateId: vatRate.id,
          imageUrl: `https://picsum.photos/seed/${skuBase}/400`,
          status: 'active'
        }
      });

      if (t.variants.length === 0) {
        // No variants, add inventory to all outlets
        for (const o of outlets) {
          await prisma.inventory.create({
            data: {
              outletId: o.id,
              productId: product.id,
              qtyOnHand: 50,
              qtyAvailable: 50
            }
          });
        }
        await prisma.productBarcode.create({ data: { productId: product.id, barcode: skuBase + '-BC' } });
      } else {
        for (const vName of t.variants) {
          const vSku = `${skuBase}-${vName.replace(/\s+/g, '')}`;
          const variant = await prisma.productVariant.create({
            data: {
              productId: product.id,
              sku: vSku,
              variantName: vName,
              retailPrice: t.price
            }
          });
          // Add inventory to all outlets
          for (const o of outlets) {
            await prisma.inventory.create({
              data: {
                outletId: o.id,
                productId: product.id,
                variantId: variant.id,
                qtyOnHand: 30,
                qtyAvailable: 30
              }
            });
          }
          await prisma.productBarcode.create({ data: { productId: product.id, variantId: variant.id, barcode: vSku + '-BC' } });
        }
      }
    } catch (err: any) {
      console.error(`Failed to seed product ${t.name} (SKU: ${skuBase}):`, err.message);
      // Don't throw, just log and continue if possible (or throw if critical)
      throw err;
    }
  }

  // 8. Tills (4 per outlet)
  console.log('Seeding 20 tills...');
  for (const o of outlets) {
    for (let t = 1; t <= 4; t++) {
      await prisma.till.create({
        data: {
          name: `${o.name} POS ${t}`,
          outletId: o.id,
          status: 'active'
        }
      });
    }
  }

  console.log('--- Seeding Complete! ---');
  console.log('Summary:');
  console.log('- 1 Venue');
  console.log('- 5 Outlets');
  console.log('- 20 Tills');
  console.log('- 16 Users (Dedicated roles per outlet)');
  console.log('- 12 Categories');
  console.log('- 41 Products with Variants & Images');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
