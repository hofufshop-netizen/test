const fallbackTemplates = [
  'مرحبًا {{name}}! لاحظنا أنك تركت سلة المشتريات. نقدر نساعدك؟',
  'رجعنا لك بعرض لطيف على سلتك ✨ هل تحب نكمل الطلب؟',
  'سلتك تنتظرك 👀 احنا جاهزين لأي استفسار قبل الإكمال.',
];

function renderTemplate(template, context) {
  return template.replace(/{{(\w+)}}/g, (_, key) => context[key] || '');
}

async function generateMessage(context) {
  const template = fallbackTemplates[Math.floor(Math.random() * fallbackTemplates.length)];
  return renderTemplate(template, context);
}

module.exports = {
  generateMessage,
};
