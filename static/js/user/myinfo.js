function preview(evt) {
	if (!evt.target.files || !evt.target.files[0]) return;
	readImageFiles([evt.target.files[0]], (dataUrl) => {
		document.querySelector('.userProfileImg').src = dataUrl;
	});
	document.querySelector('.updateBtn').style.display = 'block';
}
