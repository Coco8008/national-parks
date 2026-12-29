const researchPhotoCounts = {sanjiangyuan:28, panda:35, tiger:19, hainan:22, wuyi:35};

function openResearchAlbum(key, parkName) {
  let album = document.getElementById('field-album');
  if (!album) {
    album = document.createElement('dialog');
    album.id = 'field-album';
    album.setAttribute('aria-labelledby', 'field-title');
    album.innerHTML = '<div class="field-head"><h2 id="field-title">实践调研照片</h2><form method="dialog"><button aria-label="返回展厅">×</button></form></div><div id="field-grid" class="field-grid"></div>';
    document.body.append(album);
  }
  if (album.dataset.park !== key) {
    const photos = document.createDocumentFragment();
    for (let i = 1; i <= researchPhotoCounts[key]; i++) {
      const photo = new Image();
      photo.loading = 'lazy';
      photo.alt = parkName + '实践调研照片，第' + i + '张';
      photo.src = 'assets/research-photos/' + key + '/' + i + '.webp';
      const frame = document.createElement('figure');
      frame.append(photo);
      photos.append(frame);
    }
    album.querySelector('#field-grid').replaceChildren(photos);
    album.dataset.park = key;
  }
  album.showModal();
  album.scrollTop = 0;
}
