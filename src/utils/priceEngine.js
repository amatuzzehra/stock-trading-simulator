export function generateNextPrice(currentPrice) {
  const changePercent = (Math.random() - 0.5) * 2; // -1% to +1%
  const change = currentPrice * (changePercent / 100);
  const nextPrice = +(currentPrice + change).toFixed(2);

  return {
    price: nextPrice,
    change: +change.toFixed(2),
  };
}

export function generateHistoricalPrices(
  basePrice,
  points = 30
) {
  const data = [];
  let price = basePrice;

  for (let i = 0; i < points; i++) {
    const changePercent = (Math.random() - 0.5) * 2;
    const change = price * (changePercent / 100);
    price = +(price + change).toFixed(2);

    data.push({
      time: i,
      price,
    });
  }

  return data;
}
