const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkTills() {
  const tills = await prisma.till.findMany({
    where: { outletId: 1 }
  });
  console.log('Tills for outlet 1:', JSON.stringify(tills, null, 2));

  if (tills.length === 0) {
    console.log('No tills found for outlet 1. Seeding one...');
    const newTill = await prisma.till.create({
      data: {
        name: 'Register 1',
        outletId: 1,
        status: 'active'
      }
    });
    console.log('Created till:', newTill);
  }
}

checkTills()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
