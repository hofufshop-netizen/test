const pages = [
  { href: '/platform/dashboard.html', label: 'لوحة التحكم' },
  { href: '/platform/autopilot.html', label: 'الطيار الآلي' },
  { href: '/platform/inbox.html', label: 'البريد الوارد' },
  { href: '/platform/customers.html', label: 'العملاء' },
  { href: '/platform/flows.html', label: 'التدفقات' },
  { href: '/platform/campaigns.html', label: 'الحملات' },
  { href: '/platform/analytics.html', label: 'التحليلات' },
  { href: '/platform/segments.html', label: 'الشرائح' },
  { href: '/platform/settings.html', label: 'الإعدادات' },
  { href: '/platform/popup-builder.html', label: 'منشئ النوافذ' },
];

function renderShell() {
  const shell = document.createElement('div');
  shell.className = 'shell';
  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.innerHTML = `
    <h1>RIBH</h1>
    <nav>
      ${pages
        .map(
          (page) =>
            `<a href="${page.href}" class="${
              window.location.pathname === page.href ? 'active' : ''
            }">${page.label}</a>`
        )
        .join('')}
    </nav>
  `;

  const main = document.createElement('main');
  main.className = 'main fade-in';
  const slot = document.querySelector('[data-shell-slot]');
  if (slot) {
    main.appendChild(slot);
  }

  shell.appendChild(sidebar);
  shell.appendChild(main);
  document.body.appendChild(shell);
}

document.addEventListener('DOMContentLoaded', renderShell);
