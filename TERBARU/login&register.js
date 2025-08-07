function togglePassword(inputId, iconId) {
  const passwordInput = document.getElementById(inputId);
  const eyeIcon = document.getElementById(iconId);

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    eyeIcon.innerHTML = `
        <path stroke-linecap="round" stroke-linejoin="round"
          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 
          0-8.268-2.943-9.542-7a10.05 
          10.05 0 012.442-3.748M15 12a3 3 0 11-6 0 
          3 3 0 016 0zM3 3l18 18" />
      `;
  } else {
    passwordInput.type = "password";
    eyeIcon.innerHTML = `
        <path stroke-linecap="round" stroke-linejoin="round"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path stroke-linecap="round" stroke-linejoin="round"
          d="M2.458 12C3.732 7.943 7.522 5 12 5c4.478 0 
          8.268 2.943 9.542 7-1.274 
          4.057-5.064 7-9.542 7-4.478 0-8.268-2.943-9.542-7z" />
      `;
  }
}

function togglePassword() {
  const passwordInput = document.getElementById("password");
  const eyeIcon = document.getElementById("eyeIcon");
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    eyeIcon.setAttribute("stroke", "currentColor");
  } else {
    passwordInput.type = "password";
    eyeIcon.setAttribute("stroke", "none");
  }
}
