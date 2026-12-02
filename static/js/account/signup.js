login();

function test() {
	const pass = document.querySelector('.pass');
	const passChk = document.querySelector('.passChk');
	const passMsg = document.querySelector('.passMsg');
	if (passChk.value) {
		if (pass.value !== passChk.value) {
			passMsg.textContent = '⩗ 비밀번호가 일치하지 않습니다';
			passMsg.style.color = 'var(--errorColor)';
		} else {
			passMsg.textContent = '⩗ 비밀번호가 일치합니다';
			passMsg.style.color = 'var(--successColor)';
		}
	} else {
		passMsg.textContent = '';
	}
}

async function idCheck(evt) {
	const value = evt.target.value.trim();
	if (value.length > 0) {
		const idErr = document.querySelector('.idErr');
		const response = await fetch('/api/idCheck?id=' + encodeURIComponent(value), { method: 'get' });
		const result = await response.json();
		if (result.success) {
			idErr.textContent = '⩗ 사용할 수 있는 아이디입니다';
			idErr.style.color = 'var(--successColor)';
		} else {
			idErr.textContent = '⩗ 이미 사용 중인 아이디입니다';
			idErr.style.color = 'var(--errorColor)';
		}
	}
}

function login() {
	const userInfoLink = document.querySelector('.headerRight');
	if (!userInfoLink) return;
	userInfoLink.innerHTML = `
		<a href="/account/signin" class="loginoutLink"><button type="button"><i class="fi fi-rr-sign-in-alt"></i> Login</button></a>
	`;
}
