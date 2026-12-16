export type PricingCalculationInput = {
  purchaseCost: number;
  supplierShipping: number;
  packagingCost: number;
  preparationCost: number;
  advertisingCost: number;
  additionalCost: number;
  companyDeliveryCost: number;
  deliveryFeeCollected: number;
  paymentFeePercent: number;
  paymentFeeFixed: number;
  sellingPrice: number;
  discountPercent: number;
  quantity: number;
  targetMarginPercent: number;
};

const number = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/** Pure, reusable pricing formula. All monetary amounts are per unit unless stated otherwise. */
export const calculatePricing = (input: PricingCalculationInput) => {
  const quantity = Math.max(1, Math.floor(number(input.quantity)));
  const discountRate = Math.min(100, number(input.discountPercent)) / 100;
  const paymentRate = Math.min(99, number(input.paymentFeePercent)) / 100;
  const targetMarginRate = Math.min(95, number(input.targetMarginPercent)) / 100;
  const listPrice = number(input.sellingPrice);
  const netSellingPrice = round(listPrice * (1 - discountRate));
  const directCost = round(
    number(input.purchaseCost) + number(input.supplierShipping) + number(input.packagingCost)
    + number(input.preparationCost) + number(input.advertisingCost) + number(input.additionalCost)
    + number(input.companyDeliveryCost) - number(input.deliveryFeeCollected)
  );
  const paymentFee = round(netSellingPrice * paymentRate + number(input.paymentFeeFixed));
  const totalUnitCost = round(directCost + paymentFee);
  const netProfitPerUnit = round(netSellingPrice - totalUnitCost);
  const netSales = round(netSellingPrice * quantity);
  const totalProfit = round(netProfitPerUnit * quantity);
  const netMarginPercent = netSellingPrice > 0 ? round((netProfitPerUnit / netSellingPrice) * 100) : 0;
  const markupPercent = directCost > 0 ? round((netProfitPerUnit / directCost) * 100) : 0;
  const denominator = 1 - paymentRate;
  const breakEvenPrice = denominator > 0 ? round((directCost + number(input.paymentFeeFixed)) / denominator) : 0;
  const recommendedPrice = denominator - targetMarginRate > 0
    ? round((directCost + number(input.paymentFeeFixed)) / (denominator - targetMarginRate))
    : 0;

  return {
    quantity, listPrice, netSellingPrice, directCost, paymentFee, totalUnitCost,
    netProfitPerUnit, netSales, totalProfit, netMarginPercent, markupPercent,
    breakEvenPrice, minimumAcceptablePrice: breakEvenPrice, recommendedPrice,
    status: netProfitPerUnit < 0 ? 'loss' : netMarginPercent < input.targetMarginPercent ? 'below_target' : 'profitable' as const,
  };
};
