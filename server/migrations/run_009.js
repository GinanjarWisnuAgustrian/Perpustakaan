import addPdfPriceCurrency from './009_add_pdf_price_currency.js';

const runMigration = async () => {
  try {
    await addPdfPriceCurrency();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

runMigration();
