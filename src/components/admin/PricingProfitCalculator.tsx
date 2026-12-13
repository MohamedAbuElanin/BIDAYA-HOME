import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, RotateCcw, TrendingUp, AlertTriangle } from 'lucide-react';
import { Product } from '../../types';
import { dataStore } from '../../services/dataStore';

const money = (value: number) => `${Math.round(value).toLocaleString('ar-EG')} ج.م`;

export const PricingProfitCalculator: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => dataStore.getProducts());
  const [productId, setProductId] = useState('');
  const [purchaseCost, setPurchaseCost] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [packagingCost, setPackagingCost] = useState(0);
  const [advertisingCost, setAdvertisingCost] = useState(0);
  const [otherCost, setOtherCost] = useState(0);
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

  const result = useMemo(() => {
    const units = Math.max(1, Math.floor(quantity));
    const salePrice = listPrice * (1 - Math.min(discountPercent, 100) / 100);
    const baseCostPerUnit = purchaseCost + shippingCost + packagingCost + advertisingCost + otherCost;
    const paymentFeePerUnit = salePrice * (paymentFeePercent / 100) + paymentFeeFixed;
    const netProfitPerUnit = salePrice + deliveryCharged - baseCostPerUnit - paymentFeePerUnit;
    const revenue = salePrice * units;
    const totalProfit = netProfitPerUnit * units;
    const totalCost = (baseCostPerUnit + paymentFeePerUnit) * units;
    const netMargin = salePrice > 0 ? (netProfitPerUnit / salePrice) * 100 : 0;
    const breakEvenPrice = (baseCostPerUnit + paymentFeeFixed - deliveryCharged) / Math.max(0.01, 1 - paymentFeePercent / 100);
    const targetRate = paymentFeePercent / 100 + Math.min(targetMargin, 95) / 100;
    const suggestedPrice = targetRate < 1
      ? (baseCostPerUnit + paymentFeeFixed - deliveryCharged) / (1 - targetRate)
      : 0;
    return { units, salePrice, baseCostPerUnit, paymentFeePerUnit, netProfitPerUnit, revenue, totalProfit, totalCost, netMargin, breakEvenPrice, suggestedPrice };
  }, [purchaseCost, shippingCost, packagingCost, advertisingCost, otherCost, paymentFeePercent, paymentFeeFixed, deliveryCharged, listPrice, discountPercent, quantity, targetMargin]);

  const reset = () => {
    setProductId(''); setPurchaseCost(0); setShippingCost(0); setPackagingCost(0); setAdvertisingCost(0); setOtherCost(0);
    setPaymentFeePercent(0); setPaymentFeeFixed(0); setDeliveryCharged(0); setListPrice(0); setDiscountPercent(0); setQuantity(1); setTargetMargin(25);
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #CBD5E1', borderRadius: '8px', font: 'inherit', direction: 'ltr' as const, textAlign: 'right' as const };
  const fields = [
    ['سعر شراء المنتج', purchaseCost, setPurchaseCost], ['شحن المورد لكل قطعة', shippingCost, setShippingCost],
    ['تغليف وتجهيز لكل قطعة', packagingCost, setPackagingCost], ['إعلانات لكل قطعة', advertisingCost, setAdvertisingCost],
    ['مصاريف أخرى لكل قطعة', otherCost, setOtherCost], ['عمولة دفع ثابتة', paymentFeeFixed, setPaymentFeeFixed],
    ['رسوم التوصيل المحصلة من العميل', deliveryCharged, setDeliveryCharged]
  ] as const;

  return <div style={{ display: 'grid', gap: '24px', maxWidth: '1120px' }}>
    <section style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div><h3 style={{ margin: 0, display: 'flex', gap: '8px', alignItems: 'center', fontSize: '1.2rem' }}><Calculator size={22} color="var(--primary-700)" />حاسبة التسعير والربحية</h3><p style={{ margin: '6px 0 0', color: '#64748B', fontSize: '.88rem' }}>احسب ربح المنتج والعروض قبل نشرها، بما في ذلك التكاليف والعمولات والتوصيل.</p></div>
        <button type="button" onClick={reset} className="btn btn-outline btn-sm"><RotateCcw size={15} />إعادة ضبط</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>منتج موجود (اختياري)<select value={productId} onChange={(event) => selectProduct(event.target.value)} style={inputStyle}><option value="">إدخال يدوي</option>{products.map(product => <option value={product.id} key={product.id}>{product.name_ar} — {money(product.price)}</option>)}</select></label>
        {fields.map(([label, value, setter]) => <label key={label} style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>{label}<input type="number" min="0" value={value} onChange={updateNumber(setter)} style={inputStyle} /></label>)}
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>عمولة الدفع (%)<input type="number" min="0" max="100" value={paymentFeePercent} onChange={updateNumber(setPaymentFeePercent)} style={inputStyle} /></label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>سعر البيع قبل الخصم<input type="number" min="0" value={listPrice} onChange={updateNumber(setListPrice)} style={inputStyle} /></label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>خصم العرض (%)<input type="number" min="0" max="100" value={discountPercent} onChange={updateNumber(setDiscountPercent)} style={inputStyle} /></label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>عدد القطع<input type="number" min="1" step="1" value={quantity} onChange={updateNumber(setQuantity)} style={inputStyle} /></label>
        <label style={{ display: 'grid', gap: '6px', fontWeight: 700, fontSize: '.86rem' }}>هامش الربح المستهدف (%)<input type="number" min="0" max="95" value={targetMargin} onChange={updateNumber(setTargetMargin)} style={inputStyle} /></label>
      </div>
    </section>

    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
      {([['سعر البيع بعد الخصم', result.salePrice, '#1E293B'], ['إجمالي التكلفة للقطعة', result.baseCostPerUnit + result.paymentFeePerUnit, '#1E293B'], ['صافي الربح للقطعة', result.netProfitPerUnit, result.netProfitPerUnit >= 0 ? '#047857' : '#B91C1C'], ['صافي الربح للكمية', result.totalProfit, result.totalProfit >= 0 ? '#047857' : '#B91C1C'], ['هامش الربح', result.netMargin, result.netMargin >= 0 ? '#047857' : '#B91C1C']] as Array<[string, number, string]>).map(([label, value, color]) => <div key={label} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}><div style={{ color: '#64748B', fontSize: '.82rem', fontWeight: 700 }}>{label}</div><div style={{ color, fontWeight: 900, fontSize: '1.35rem', marginTop: '6px' }}>{label === 'هامش الربح' ? `${value.toFixed(1)}%` : money(value)}</div></div>)}
    </section>

    <section style={{ background: result.netProfitPerUnit >= 0 ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${result.netProfitPerUnit >= 0 ? '#A7F3D0' : '#FECACA'}`, borderRadius: 'var(--radius-lg)', padding: '20px', display: 'grid', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: result.netProfitPerUnit >= 0 ? '#047857' : '#B91C1C', fontWeight: 800 }}>{result.netProfitPerUnit >= 0 ? <TrendingUp size={20} /> : <AlertTriangle size={20} />}{result.netProfitPerUnit >= 0 ? 'العرض مربح وفق المدخلات الحالية.' : 'تنبيه: العرض يسبب خسارة وفق المدخلات الحالية.'}</div>
      <div style={{ color: '#334155', fontSize: '.9rem' }}>نقطة التعادل: <strong>{money(result.breakEvenPrice)}</strong> للقطعة. وللوصول إلى هامش {targetMargin}%، سعر البيع المقترح قبل أي خصم هو <strong>{money(result.suggestedPrice)}</strong>.</div>
      <div style={{ color: '#64748B', fontSize: '.8rem' }}>إجمالي إيراد الكمية: {money(result.revenue)} · إجمالي التكلفة: {money(result.totalCost)} · عدد القطع: {result.units}</div>
    </section>
  </div>;
};
