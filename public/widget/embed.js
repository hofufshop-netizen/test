(function () {
  const popup = document.createElement('div');
  popup.style.position = 'fixed';
  popup.style.bottom = '24px';
  popup.style.right = '24px';
  popup.style.background = '#111827';
  popup.style.color = '#fff';
  popup.style.padding = '16px';
  popup.style.borderRadius = '12px';
  popup.style.boxShadow = '0 20px 40px rgba(0,0,0,0.35)';
  popup.style.zIndex = '9999';
  popup.innerHTML = 'لا تغادر قبل الحصول على عرض خاص!';
  document.body.appendChild(popup);
})();
