(() => {
  const menu = document.getElementById('contact-menu');
  const feedback = document.getElementById('feedback-window');
  const form = document.getElementById('feedback-form');
  const message = document.getElementById('feedback-text');
  const error = document.getElementById('feedback-error');
  const toast = document.getElementById('feedback-toast');
  let noticeTimer;

  menu.querySelector('.paper-close').onclick = () => menu.close();
  menu.querySelectorAll('[data-open]').forEach(button => {
    button.onclick = () => {
      toast.textContent = '';
      error.textContent = '';
      const child = document.getElementById(button.dataset.open);
      menu.classList.add('child-open');
      child.addEventListener('close', () => {
        menu.classList.remove('child-open');
        if (!toast.textContent) button.focus();
      }, {once:true});
      child.showModal();
    };
  });

  menu.addEventListener('close', () => {
    clearTimeout(noticeTimer);
    toast.textContent = '';
  });

  form.onsubmit = event => {
    event.preventDefault();
    const note = message.value.trim();
    if (!note) {
      error.textContent = '请先填写反馈内容。';
      message.focus();
      return;
    }
    // 静态展览只演示反馈交互，不存储或发送内容。
    error.textContent = '';
    form.reset();
    feedback.close();
    toast.textContent = '演示完成，反馈内容未发送。';
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      toast.textContent = '';
      if (menu.open) menu.querySelector('[data-open="feedback-window"]').focus();
    }, 2200);
  };

  // Store the two preferences until the exhibition's audio has been approved.
  for (const slider of menu.querySelectorAll('input[type="range"]')) {
    try { slider.value = localStorage.getItem(slider.id) ?? slider.value; } catch {}
    function updateLevel() {
      slider.style.setProperty('--level', slider.value + '%');
      slider.setAttribute('aria-valuetext', slider.value + '%');
    }
    slider.oninput = () => {
      updateLevel();
      try { localStorage.setItem(slider.id, slider.value); } catch {}
    };
    updateLevel();
  }
})();
