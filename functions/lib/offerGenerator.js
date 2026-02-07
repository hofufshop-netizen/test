const seasonalFallback = {
  ramadan: 'عرض رمضان المبارك - خصم خاص لك!',
  eid: 'عيدك مبارك! خصم حصري اليوم فقط',
  national: 'اليوم الوطني السعودي - عرض لا يفوت',
};

function generateOffer(context) {
  const headline = seasonalFallback[context.season] || 'عرض حصري لك في سلتك';
  return {
    headline,
    urgency: 'العرض ينتهي خلال 24 ساعة',
    scarcity: 'المخزون محدود',
    bonus: 'توصيل مجاني داخل السعودية',
    guarantee: 'استرجاع خلال 7 أيام',
    cta: 'أكمل طلبك الآن',
  };
}

module.exports = {
  generateOffer,
};
