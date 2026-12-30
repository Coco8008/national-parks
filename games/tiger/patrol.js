const stories=[
 [17,'虎纹有什么用？','东北虎的条纹藏在林间光影中，也能帮助巡护员辨认个体。'],
 [17,'怎样认出东北豹？','比对东北豹同一侧的玫瑰斑纹，就能辨认个体。'],
 [0,'虎为什么需要鹿？','梅花鹿是东北虎的猎物。保护鹿群，也为虎留住了食物。'],
 [0,'野猪和虎有何关系？','野猪在林下寻找食物，也是东北虎的重要猎物。'],
 [0,'马鹿去哪儿觅食？','马鹿取食草和嫩枝。保护林地，也能为虎保留猎物。'],
 [17,'如何辨认猞猁？','看相机影像里的耳尖和尾巴。猞猁有黑色耳簇，尾巴很短。'],
 [8,'松鼠如何帮森林？','欧亚红松鼠会储藏种子。遗落的种子有机会长成幼苗。'],
 [18,'红豆杉如何辨认？','东北红豆杉的种子外有红色杯状假种皮。巡护时只观察，不采摘。'],
 [6,'紫椴吸引谁？','紫椴开花时，蜜蜂会来采蜜。林中树木为许多动物提供食物。'],
 [13,'水曲柳怎样传播？','水曲柳的果实带翅，能随风离开母树，在湿润林地萌发。'],
 [12,'黄檗的果实谁吃？','鸟类取食黄檗果实，也能把种子带到林中其他地方。'],
 [17,'原麝也有角吗？','原麝没有角。观察相机影像，成年雄麝常露出长长的上犬齿。'],
 [3,'蕨丛里藏着谁？','蕨类和灌木形成林下遮蔽，野猪等动物能在其间活动。'],
 [2,'谁在溪边停留？','梅花鹿等动物到溪边饮水。少些干扰，动物才敢靠近水源。'],
 [13,'苔藓如何留住水？','苔藓像小海绵一样吸水，让溪边的林地保持湿润。'],
 [14,'石头也能长绿？','阴湿的岩石表面能长出苔藓，小动物也能在石缝里藏身。'],
 [2,'怎样连通森林？','生态廊道连接两片森林，方便鹿群穿行、虎豹觅食。'],
 [1,'红外相机拍到谁？','动物经过时，红外相机会自动拍摄。巡护员能从影像中认出东北豹。'],
 [17,'巡护员怎样找虎豹？','巡护员查看足迹和红外相机影像，就能了解虎豹的活动路线。']
].map(([other,title,msg],i)=>[i,other,title,msg]);
const threats=[
 [18,'猎套会误伤虎豹和鹿。发现后保持距离，记录位置并报告。'],
 [16,'移除阻碍通行的围栏，能让虎豹重新穿行于林地之间。'],
 [2,'鹿群减少，虎豹的食物也会减少。巡护员会持续监测。'],
 [0,'减少夜间灯光和噪声，为虎豹留出安静的活动空间。'],
 [7,'保护天然林和林下植被，让动物有地方藏身和觅食。'],
 [18,'加固畜舍并及时预警，可以减少居民和虎豹之间的冲突。']
];
threats.forEach(([other,msg],i)=>stories.push([19+i,other,names[19+i],msg]));
const missions=[
 ['记录虎豹','东北虎和东北豹各消除一组。重复记录同一种只计一次。'],
 ['调查猎物','消除两组梅花鹿、野猪或马鹿，记录森林里的猎物。'],
 ['修复林地','消除两组植物、溪流、苔藓或岩石，修复栖息环境。'],
 ['排除威胁','点红圈并答对两道保护题。答错可重试，红圈不占槽位。']
];
function missionRows(s,detail=false){
 return [2,1,0,3].map(i=>{
 const [name,desc]=missions[i];
 const n=Math.min(2,s.record[i]);
 return '<div class="duty '+(n===2?'done':'')+'"><em>'+icon([0,2,7,19][i])+'</em><span>'+name+'</span><b>'+n+'/2</b></div>'+(detail?'<p>'+desc+'</p>':'')
 }).join('')
}
function missionBook(back=closePanel){
 panel.className='';dialog('巡护清单',missionRows(state,true)+'<p>完成四项任务后，继续三消，集满 100 分。</p>',[['返回',back],['行动卡 '+state.cards.size+'/6',()=>album(()=>missionBook(back))]])
}
function hint(s){
 const pick=s.slots.find(i=>s.slots.filter(n=>i===n).length===2&&field.querySelector('[data-id="'+i+'"]'));
 if(pick!==undefined)return '再找一个'+names[pick];
 if(field.querySelector('.danger'))return '点红圈，处理威胁';
 if(s.slots.some(i=>field.querySelector('[data-id="'+i+'"]')))return '先凑齐槽中同类';
 const next=[...field.children].find(b=>+b.dataset.id<19);
 return next?'先收集'+names[next.dataset.id]:'等待补充泡泡'
}
function storyBody(i){
 const [a,b,q,msg]=stories[i];
 return '<div class="linkArt">'+icon(a)+'<span>◆</span>'+icon(b)+'</div><b>'+q+'</b><p>'+msg+'</p>'
}
function readStory(back=closePanel){
 panel.className='';dialog('森林关系 · '+names[state.story],'<div class="reading">'+storyBody(state.story)+'</div>',[['下一页',()=>{turn(1);readStory(back)}],['返回',back],['图鉴',()=>album(()=>readStory(back))]])
}
function turn(step){state.story=(state.story+step+stories.length)%stories.length;showStory(state)}
function showStory(s){
 $('#right').innerHTML='<header><button aria-label="上一条">‹</button>森林关系<button aria-label="下一条">›</button></header>'+storyBody(s.story)+'<button class="foot">查看图鉴　'+s.found.size+'/12</button>';
 const buttons=$('#right').querySelectorAll('button');buttons[0].onclick=()=>turn(-1);buttons[1].onclick=()=>turn(1);buttons[2].onclick=()=>album()
}
function patrolPanels(s){
 const l=$('#left');
 s.story??=17;
 l.innerHTML='<header>巡护清单</header>'+missionRows(s)+'<small>'+hint(s)+'</small><button class="foot">任务说明 · 行动卡</button>';
 l.querySelector('button').onclick=()=>missionBook();
 showStory(s);

}
