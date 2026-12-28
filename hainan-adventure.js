const guardianCards = [
  {question:'遇到林下的小动物，\n你会怎么观察？', options:['保持距离','走近触摸'], correct:0, feedback:'远远观察，把活动空间留给它。', art:null, alt:'叶下的小动物与步道上的脚印'},
  {question:'想拍下远处的小动物，\n你会怎么做？', options:['靠近追拍','拉近镜头'], correct:1, feedback:'拉近镜头，也能留下相遇的瞬间。', art:'camera', alt:'相机朝向停在叶片上的蝴蝶'},
  {question:'步道旁出现一条近路，\n你会怎么走？', options:['沿步道走','穿过草丛'], correct:0, feedback:'沿步道行走，给林下留一片安静。', art:'trail', alt:'蕨丛中的步道和木路标'},
  {question:'想记住雨林里的发现，\n你会怎么做？', options:['带走实物','画进手账'], correct:1, feedback:'把发现画进手账，把它留在雨林。', art:'sketch', alt:'画着蝴蝶的手账和铅笔'},
  {question:'离开观察点前，\n随身垃圾怎么处理？', options:['随身带走','留在原地'], correct:0, feedback:'收好纸巾和包装，让林地保持原样。', art:'litter', alt:'收纳袋旁的纸巾和包装纸'}
];
function showAdventure(stage) {
  stage.innerHTML = `
    <button class="draw-task" aria-label="抽取下一张守护任务卡"></button>
    <p class="task-question" aria-live="polite"></p>
    <div class="task-art" role="img"><img alt="" hidden></div>
    <button class="task-answer choice-one"><span></span></button>
    <button class="task-answer choice-two"><span></span></button>
    <p class="task-result" role="status"></p>
    <button class="forest-film" aria-haspopup="dialog" aria-label="播放普法视频《雨林Online》">▶ 普法视频</button>`;
  const answers = [...stage.querySelectorAll('.task-answer')];
  const result = stage.querySelector('.task-result');
  let index = 0;
  function draw() {
    const card = guardianCards[index];
    const illustration = stage.querySelector('.task-art');
    const image = illustration.querySelector('img');
    illustration.setAttribute('aria-label',card.alt);
    illustration.classList.toggle('replacement',Boolean(card.art));
    image.hidden = !card.art;
    if (card.art) image.src = 'assets/hainan/task-' + card.art + '.webp';
    stage.querySelector('.task-question').textContent = card.question;
    result.textContent = '';
    answers.forEach((button,i) => {
      button.firstChild.textContent = card.options[i];
      button.setAttribute('aria-pressed','false');
    });
  }
  stage.querySelector('.draw-task').onclick = () => {index=(index+1)%guardianCards.length;draw()};
  answers.forEach((button,i) => button.onclick = () => {
    answers.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    result.textContent = i === guardianCards[index].correct ? guardianCards[index].feedback : '再想一想，怎样做能减少打扰？';
  });
  stage.querySelector('.forest-film').onclick = () => playHainanFilm('rainforest-online.mp4', '雨林Online');
  draw();
}
const rainforestCinema = document.querySelector('#rainforest-cinema');
rainforestCinema.addEventListener('close',()=>rainforestCinema.querySelector('video').pause());
rainforestCinema.querySelector('video').addEventListener('error',()=>rainforestCinema.querySelector('p').hidden=false);
