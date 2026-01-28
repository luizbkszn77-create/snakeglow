const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const SIZE = 20;
const COLS = canvas.width / SIZE;
const ROWS = canvas.height / SIZE;

let snake, prevSnake, food;
let dir, nextDir;
let score = 0;
let skin = "cyan";
let running = false;

const STEP_TIME = 120;
let lastStep = 0;

// telas
const menu = document.getElementById("menu");
const hud = document.getElementById("hud");
const gameoverScreen = document.getElementById("gameover");

// joystick
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
let joyActive=false, joyStartX=0, joyStartY=0;

/* START */
function startGame(){
    skin = document.getElementById("skin").value;

    menu.classList.add("hidden");
    gameoverScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    canvas.classList.remove("hidden");

    score = 0;
    document.getElementById("score").innerText = score;

    snake=[];
    for(let i=5;i>=0;i--) snake.push({x:i+6,y:10});
    prevSnake=JSON.parse(JSON.stringify(snake));

    dir={x:1,y:0};
    nextDir={x:1,y:0};

    spawnFood();
    running=true;
    lastStep=performance.now();
    requestAnimationFrame(loop);
}

/* FOOD */
function spawnFood(){
    do{
        food={
            x:Math.floor(Math.random()*COLS),
            y:Math.floor(Math.random()*ROWS)
        };
    }while(snake.some(s=>s.x===food.x && s.y===food.y));
}

/* TECLADO */
document.addEventListener("keydown",e=>{
    if(!running) return;
    if(e.key==="ArrowUp"&&dir.y!==1) nextDir={x:0,y:-1};
    if(e.key==="ArrowDown"&&dir.y!==-1) nextDir={x:0,y:1};
    if(e.key==="ArrowLeft"&&dir.x!==1) nextDir={x:-1,y:0};
    if(e.key==="ArrowRight"&&dir.x!==-1) nextDir={x:1,y:0};
});

/* JOYSTICK */
joystick.addEventListener("touchstart",e=>{
    joyActive=true;
    const t=e.touches[0];
    joyStartX=t.clientX;
    joyStartY=t.clientY;
});

joystick.addEventListener("touchmove",e=>{
    if(!joyActive||!running) return;

    const t=e.touches[0];
    let dx=t.clientX-joyStartX;
    let dy=t.clientY-joyStartY;

    const max=40;
    const dist=Math.hypot(dx,dy);
    if(dist>max){
        dx=dx/dist*max;
        dy=dy/dist*max;
    }

    stick.style.transform=`translate(${dx}px,${dy}px)`;

    if(Math.abs(dx)>Math.abs(dy)){
        if(dx>10&&dir.x!==-1) nextDir={x:1,y:0};
        if(dx<-10&&dir.x!==1) nextDir={x:-1,y:0};
    }else{
        if(dy>10&&dir.y!==-1) nextDir={x:0,y:1};
        if(dy<-10&&dir.y!==1) nextDir={x:0,y:-1};
    }
},{passive:false});

joystick.addEventListener("touchend",()=>{
    joyActive=false;
    stick.style.transform="translate(0,0)";
});

/* LOOP */
function loop(time){
    if(!running) return;

    if(time-lastStep>=STEP_TIME){
        prevSnake=JSON.parse(JSON.stringify(snake));
        update();
        lastStep=time;
    }

    draw((time-lastStep)/STEP_TIME);
    requestAnimationFrame(loop);
}

/* UPDATE */
function update(){
    dir=nextDir;

    const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};

    if(head.x<0||head.y<0||head.x>=COLS||head.y>=ROWS||snake.some(s=>s.x===head.x&&s.y===head.y)){
        endGame(); return;
    }

    snake.unshift(head);

    if(head.x===food.x&&head.y===food.y){
        score++;
        document.getElementById("score").innerText=score;
        spawnFood();
    }else snake.pop();
}

/* DRAW */
function draw(a){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // food
    ctx.fillStyle="#ff3366";
    ctx.shadowBlur=20;
    ctx.shadowColor="#ff3366";
    ctx.beginPath();
    ctx.arc(food.x*SIZE+SIZE/2,food.y*SIZE+SIZE/2,SIZE/2,0,Math.PI*2);
    ctx.fill();

    // corpo
    ctx.lineCap="round";
    ctx.lineJoin="round";
    ctx.lineWidth=SIZE;
    ctx.strokeStyle=getSkinColor();
    ctx.shadowBlur=30;
    ctx.shadowColor=getSkinColor();

    ctx.beginPath();
    snake.forEach((s,i)=>{
        const ps=prevSnake[i]||s;
        const x=(ps.x+(s.x-ps.x)*a)*SIZE+SIZE/2;
        const y=(ps.y+(s.y-ps.y)*a)*SIZE+SIZE/2;
        if(i===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
    });
    ctx.stroke();

    // cabeça
    const h=snake[0], ph=prevSnake[0];
    const hx=(ph.x+(h.x-ph.x)*a)*SIZE+SIZE/2;
    const hy=(ph.y+(h.y-ph.y)*a)*SIZE+SIZE/2;

    ctx.fillStyle=getSkinColor();
    ctx.shadowBlur=35;
    ctx.beginPath();
    ctx.arc(hx,hy,SIZE*0.7,0,Math.PI*2);
    ctx.fill();
}

/* SKINS */
function getSkinColor(){
    if(skin==="cyan") return "#00ffff";
    if(skin==="green") return "#00ff00";
    if(skin==="fire") return "#ff6600";
    return `hsl(${(Date.now()/10)%360},100%,50%)`;
}

/* GAME OVER */
function endGame(){
    running=false;
    hud.classList.add("hidden");
    canvas.classList.add("hidden");
    gameoverScreen.classList.remove("hidden");
    document.getElementById("finalScore").innerText=score;
}

function restart(){ startGame(); }
function backToMenu(){
    gameoverScreen.classList.add("hidden");
    menu.classList.remove("hidden");
}
