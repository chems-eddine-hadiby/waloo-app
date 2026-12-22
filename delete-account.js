// Account deletion request page (fr/en/ar): opens a pre-filled e-mail to Waloo.
// External file (no inline script) so the Content-Security-Policy can forbid inline scripts.
(function () {
  var TEXTS = {
    fr: {
      invalid: 'Veuillez entrer une adresse e-mail valide.',
      subject: 'Suppression de mon compte Waloo',
      body: ['Bonjour,', '', 'Je souhaite supprimer mon compte Waloo.', 'E-mail du compte : {email}', '',
        'Je comprends que cette action est irréversible et que toutes mes données seront supprimées.'],
    },
    en: {
      invalid: 'Please enter a valid email address.',
      subject: 'Delete my Waloo account',
      body: ['Hello,', '', 'I would like to delete my Waloo account.', 'Account email: {email}', '',
        'I understand this action is irreversible and all my data will be deleted.'],
    },
    ar: {
      invalid: 'يرجى إدخال بريد إلكتروني صحيح.',
      subject: 'حذف حسابي في Waloo',
      body: ['مرحباً،', '', 'أود حذف حسابي في Waloo.', 'بريد الحساب: {email}', '',
        'أفهم أن هذا الإجراء لا رجعة فيه وسيتم حذف جميع بياناتي.'],
    },
  };

  function texts() {
    var lang = (document.documentElement.getAttribute('lang') || 'fr').slice(0, 2).toLowerCase();
    return TEXTS[lang] || TEXTS.fr;
  }

  function sendDeletionRequest() {
    var input = document.getElementById('email');
    var email = input ? input.value.trim() : '';
    var tx = texts();
    if (!email || email.indexOf('@') < 1) {
      alert(tx.invalid);
      return;
    }
    var body = tx.body.join('\n').replace('{email}', email);
    window.location.href = 'mailto:waloo.business@gmail.com?subject=' + encodeURIComponent(tx.subject) +
      '&body=' + encodeURIComponent(body);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var input = document.getElementById('email');
    var button = document.getElementById('delete-submit');
    if (button) button.addEventListener('click', sendDeletionRequest);
    if (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') sendDeletionRequest();
      });
    }
  });
})();
