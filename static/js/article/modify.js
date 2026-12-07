(function initFocus() {
	const form = document.updatePostForm;
	if (!form || !form.message) return;
	const message = form.message;
	const len = message.value.length;
	message.focus();
	message.setSelectionRange(len, len);
})();

function preview(evt) {
	let imageContainer = document.querySelector('.imageContainer');
	if (!imageContainer) {
		const html = `
			<div class="imageContainer">
				<div style="padding-bottom: 200px;"></div>
				<div class="previewWrap"></div>
			</div>
		`;
		document.querySelector('.fileModify').insertAdjacentHTML('beforebegin', html);
	} else {
		const imageWrap = document.querySelector('.imageWrap');
		if (imageWrap) imageWrap.style.display = 'none';
	}

	const previewWrap = document.querySelector('.previewWrap');
	previewWrap.innerHTML = '';
	readImageFiles(evt.target.files, (dataUrl) => {
		const div = document.createElement('div');
		const img = document.createElement('img');
		img.src = dataUrl;
		div.style.backgroundImage = `url(${dataUrl})`;
		div.appendChild(img);
		previewWrap.appendChild(div);
	});
}
