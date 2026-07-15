function nextCode(prefix, lastCode) {
  const lastNumber = String(lastCode || '').match(/\d+$/)?.[0] || 0;
  const nextNumber = Number(lastNumber) + 1;

  return `${prefix}-${String(nextNumber).padStart(4, '0')}`;
}

module.exports = { nextCode };
