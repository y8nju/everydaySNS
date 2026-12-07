function readImageFiles(files, onLoad) {
	if (!files || files.length === 0) return;
	Array.from(files).forEach((file) => {
		const reader = new FileReader();
		reader.onload = function (rst) {
			onLoad(rst.target.result, file);
		};
		reader.readAsDataURL(file);
	});
}
