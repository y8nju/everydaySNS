function moreContent() {
	const menu = document.querySelector('.moreContent');
	if (menu) menu.classList.toggle('active');
}

function isModal(displayValue) {
	const modal = document.querySelector('#modal');
	if (modal) modal.style.display = displayValue;
}

function createCommentElement(comment) {
	const wrapper = document.createElement('div');
	wrapper.className = 'row comment';

	const avatarWrap = document.createElement('div');
	const img = document.createElement('img');
	img.src = comment.commneterImage || '/images/user/userProfile.png';
	img.alt = `${comment.commenterId || ''} image`;
	img.className = 'userProfileImg';
	img.onerror = function () {
		this.src = '/images/user/userProfile.png';
	};
	avatarWrap.appendChild(img);

	const bodyWrap = document.createElement('div');
	bodyWrap.className = 'grow1 messageArea';

	const metaRow = document.createElement('div');
	const idSpan = document.createElement('span');
	idSpan.className = 'commenterId';
	idSpan.textContent = comment.commenterId || '';

	const dateSpan = document.createElement('span');
	dateSpan.className = 'createAt';
	dateSpan.textContent = comment.createdAt ? new Date(comment.createdAt).toLocaleString() : '';

	metaRow.appendChild(idSpan);
	metaRow.appendChild(document.createTextNode(' '));
	metaRow.appendChild(dateSpan);

	const msgDiv = document.createElement('div');
	msgDiv.className = 'commnetMessage';
	msgDiv.textContent = comment.commnetMessage || '';

	bodyWrap.appendChild(metaRow);
	bodyWrap.appendChild(msgDiv);

	wrapper.appendChild(avatarWrap);
	wrapper.appendChild(bodyWrap);
	return wrapper;
}

async function sendAddReq(evt) {
	const targetId = evt.target.dataset.targetid;
	const input = document.querySelector('.commentWrite');
	const message = input.value.trim();
	if (!message) {
		return;
	}

	const response = await fetch('/api/comment', {
		method: 'post',
		body: JSON.stringify({ targetId, message }),
		headers: { 'Content-type': 'application/json' },
	});
	const result = await response.json();
	if (result.success && Array.isArray(result.comment) && result.comment.length > 0) {
		const lastComment = result.comment[result.comment.length - 1];
		document.querySelector('.cnt').textContent = result.comment.length;
		document.querySelector('.commentsList').appendChild(createCommentElement(lastComment));
		input.value = '';
	}
}
