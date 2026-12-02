logout();

function preview(evt) {
	if (evt.target.files && evt.target.files[0]) {
		const reader = new FileReader();
		reader.readAsDataURL(evt.target.files[0]);
		reader.onload = function (rst) {
			document.querySelector('.userProfileImg').src = rst.target.result;
		};
		document.querySelector('.updateBtn').style.display = 'block';
	}
}

function logout() {
	const userInfoLink = document.querySelector('.headerRight');
	if (!userInfoLink) return;
	userInfoLink.innerHTML = `
		<a href="/user/exit" class="loginoutLink"><button type="button"><i class="fi fi-rr-sign-out-alt"></i> Logout</button></a>
	`;
}
