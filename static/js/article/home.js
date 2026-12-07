function preview(evt) {
	const wrap = document.querySelector('.previewWrap');
	wrap.innerHTML = '';
	readImageFiles(evt.target.files, (dataUrl) => {
		const img = document.createElement('img');
		img.src = dataUrl;
		wrap.appendChild(img);
	});
}
