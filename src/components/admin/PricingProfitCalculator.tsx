import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, RotateCcw, TrendingUp, AlertTriangle } from 'lucide-react';
import { Product } from '../../types';
import { dataStore } from '../../services/dataStore';
import { calculatePricing } from '../../services/financialCalculations';

const money = (value: number) => `${Math.round(value).toLocaleString('ar-EG')} ج.م`;

export const PricingProfitCalculator: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => dataStore.getProducts());
  const [productId, setProductId] = useState('');
  const [purchaseCost, setPurchaseCost] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [packagingCost, setPackagingCost] = useState(0);
  const [preparationCost, setPreparationCost] = useState(0);
  const [advertisingCost, setAdvertisingCost] = useState(0);
  const [otherCost, setOtherCost] = useState(0);
  const [companyDeliveryCost, setCompanyDeliveryCost] = useState(0);
  const [paymentFeePercent, setPaymentFeePercent] = useState(0);
  const [paymentFeeFixed, setPaymentFeeFixed] = useState(0);
  const [deliveryCharged, setDeliveryCharged] = useState(0);
  const [listPrice, setListPrice] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [targetMargin, setTargetMargin] = useState(25);

  useEffect(() => dataStore.subscribe(() => setProducts(dataStore.getProducts())), []);

  const updateNumber = (setter: (value: number) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setter(Math.max(0, Number(event.target.value) || 0));
  };

  const selectProduct = (id: string) => {
    setProductId(id);
    const product = products.find((item) => item.id === id);
    if (product) setListPrice(product.price);
  };

  const result = useMemo(() => calculatePricing({
    purchaseCost, supplierShipping: shippingCost, packagingCost, preparationCost, advertisingCost, additionalCost: otherCost,
    companyDeliveryCost, deliveryFeeCollected: deliveryCharged, paymentFeePercent, paymentFeeFixed, sellingPrice: listPrice,
    discountPercent, quantity, targetMarginPercent: targetMargin
  }), [purchaseCost, shippingCost, packagingCost, preparationCost, advertisingCost, otherCost, companyDeliveryCost, paymentFeePercent, paymentFeeFixed, deliveryCharged, listPrice, discountPercent, quantity, targetMargin]);

  const reset = () => {
    setProductId(''); setPurchaseCost(0); setShippingCost(0); setPackagingCost(0); setPreparationCost(0); setAdvertisingCost(0); setOtherCost(0); setCompanyDeliveryCost(0);
    setPaymentFeePercent(0); setPaymentFeeFixed(0); setDeliveryCharged(0); setListPrice(0); setDiscountPercent(0); setQuantity(1); setTargetMargin(25);
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', font: 'inherit', direction: 'ltr' as const, textAlign: 'right' as const };
  const numericInput = (value: number, setter: (value: number) => void, placeholder = '0') => (
    <input
      type="text"
      inputMode="decimal"
      placeholder={placeholder}
      value={value === 0 ? '' : value}
      onChange={updateNumber(setter)}
      style={inputStyle}
    />
  );
  const fields = [
    ['سعر شراء المنتج', purchaseCost, setPurchaseCost], ['شحن المورد لكل قطعة', shippingCost, setShippingCost],
    ['تغليف لكل قطعة', packagingCost, setPackagingCost], ['تجهيز لكل قطعة', preparationCost, setPreparationCost], ['إعلانات لكل قطعة', advertisingCost, setAdvertisingCost],
    ['مصاريف أخرى لكل قطعة', otherCost, setOtherCost], ['عمولة دفع ثابتة', paymentFeeFixed, setPaymentFeeFixed],
    ['تكلفة توصيل تتحملها الشركة', companyDeliveryCost, setCompanyDeliveryCost], ['رسوم التوصيل المحصلة من العميل', deliveryCharged, setDeliveryCharged]
  ] as const;

  return <div style={{ display: 'grid', gap: '24px', maxWidth: '1120px' }}>
    <section style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div><h3 style={{ margin: 0, display: 'flex', gap: '8px', alignItems: 'center', fontSize: '1.2rem' }}><Calculator size={22} color="var(--primary-700)" />حاسبة التسعير والربحية</h3><p style={{ margin: '6px 0 0', color: '#64748B', fontSize: '.88rem' }}>احسب ربح المنتج والعروض قبل نشرها، بما في ذلك التكاليف والعمولات والتوصيل.</p></div>
        <button type="button" onClick={reset} className="btn btn-outline btn-sm"><RotateCcw size={15} />إعادة ضبط</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>منتج موجود (اختياري)<select value={productId} onChange={(event) => selectProduct(event.target.value)} style={inputStyle}><option value="">إدخال يدوي</option>{products.map(product => <option value={product.id} key={product.id}>{product.name_ar} — {money(product.price)}</option>)}</select></label>
        {fields.map(([label, value, setter]) => <label key={label} style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>{label}{numericInput(value, setter)}</label>)}
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>عمولة الدفع (%) {numericInput(paymentFeePercent, setPaymentFeePercent)}</label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>سعر البيع قبل الخصم {numericInput(listPrice, setListPrice)}</label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>خصم العرض (%) {numericInput(discountPercent, setDiscountPercent)}</label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>عدد القطع {numericInput(quantity, setQuantity, 'مثال: 1')}</label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>هامش الربح المستهدف (%) {numericInput(targetMargin, setTargetMargin, 'مثال: 25')}</label>
      </div>
    </section>

    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
      {([['سعر البيع بعد الخصم', result.netSellingPrice, '#1E293B'], ['إجمالي التكلفة للقطعة', result.totalUnitCost, '#1E293B'], ['صافي الربح للقطعة', result.netProfitPerUnit, result.netProfitPerUnit >= 0 ? '#047857' : '#B91C1C'], ['صافي الربح للكمية', result.totalProfit, result.totalProfit >= 0 ? '#047857' : '#B91C1C'], ['هامش الربح', result.netMarginPercent, result.netMarginPercent >= 0 ? '#047857' : '#B91C1C'], ['نسبة الزيادة على التكلفة', result.markupPercent, '#1E293B']] as Array<[string, number, string]>).map(([label, value, color]) => <div key={label} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}><div style={{ color: '#64748B', fontSize: '.82rem', fontWeight: 700 }}>{label}</div><div style={{ color, fontWeight: 900, fontSize: '1.35rem', marginTop: '6px' }}>{label.includes('نسبة') || label === 'هامش الربح' ? `${value.toFixed(1)}%` : money(value)}</div></div>)}
    </section>

    <section style={{ background: result.status === 'loss' ? '#FEF2F2' : result.status === 'below_target' ? '#FFFBEB' : '#ECFDF5', border: `1px solid ${result.status === 'loss' ? '#FECACA' : result.status === 'below_target' ? '#FDE68A' : '#A7F3D0'}`, borderRadius: 'var(--radius-lg)', padding: '20px', display: 'grid', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: result.status === 'loss' ? '#B91C1C' : result.status === 'below_target' ? '#92400E' : '#047857', fontWeight: 800 }}>{result.status === 'profitable' ? <TrendingUp size={20} /> : <AlertTriangle size={20} />}{result.status === 'loss' ? 'تنبيه: العرض يسبب خسارة وفق المدخلات الحالية.' : result.status === 'below_target' ? 'العرض مربح لكنه أقل من هامش الربح المستهدف.' : 'العرض يحقق هامش الربح المستهدف.'}</div>
      <div style={{ color: '#334155', fontSize: '.9rem' }}>نقطة التعادل والحد الأدنى المقبول: <strong>{money(result.breakEvenPrice)}</strong> للقطعة. وللوصول إلى هامش {targetMargin}%، سعر البيع المقترح قبل أي خصم هو <strong>{money(result.recommendedPrice)}</strong>.</div>
      <div style={{ color: '#64748B', fontSize: '.8rem' }}>صافي مبيعات الكمية: {money(result.netSales)} · إجمالي الربح: {money(result.totalProfit)} · عدد القطع: {result.quantity}</div>
    </section>
  </div>;
};
