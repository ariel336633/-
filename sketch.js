// 背景动画相关变量
let forms = [];
let colors = ["#fe4a49", "#fed766", "#009fb7", "#f0f0f0"];

// 测验相关变量
let questions = [
  {
    question: "p5.js中，哪個函數用於建立畫布？",
    options: ["createWindow()", "makeCanvas()", "createCanvas()", "setupCanvas()"],
    correct: 2
  },
  {
    question: "以下哪個函數在程式啟動時只執行一次？",
    options: ["draw()", "setup()", "start()", "init()"],
    correct: 1
  },
  {
    question: "p5.js中，用於繪製矩形的函數是？",
    options: ["rect()", "square()", "box()", "drawRect()"],
    correct: 0
  }
];

let currentQuestions = [];
let currentQ = 0;
let userAnswers = [];
let state = "start"; // start, quiz, feedback, result
let score = 0;
let feedbackText = "";
let selectedOption = -1; // 记录选中的选项

// 统一字号配置
const FONT_SIZE_TITLE = 36;    // 大标题（测验名称、结果标题）
const FONT_SIZE_SUBTITLE = 24; // 按钮文字、题目内容、鼓励文字
const FONT_SIZE_CONTENT = 22;  // 选项、答案提示
const FONT_SIZE_SMALL = 20;    // 辅助说明文字
const FONT_SIZE_TINY = 14;     // 全屏提示

// 初始化
function setup() {
  createCanvas(windowWidth, windowHeight);
  rectMode(CENTER);
  strokeWeight(2);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL); // 全局锁定正常粗细
  textFont('sans-serif'); // 统一字体家族
  
  // 初始化背景动画
  initBackgroundForms();
  
  // 全屏切换（按F键）
  document.addEventListener('keydown', e => {
    if (e.key === 'f' || e.key === 'F') fullscreen(!fullscreen());
  });
}

// 初始化背景图形
function initBackgroundForms() {
  let seg = 8;
  let w = width / seg;
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < seg; j++) {
      let x = i * w + w/2;
      let y = j * w + w/2;
      let rnd = int(random(5) + 1);
      switch(rnd) {
        case 1: forms.push(new Form01(x, y, w)); break;
        case 2: forms.push(new Form02(x, y, w)); break;
        case 3: forms.push(new Form03(x, y, w)); break;
        case 4: forms.push(new Form04(x, y, w)); break;
        case 5: forms.push(new Form05(x, y, w)); break;
      }
    }
  }
}

// 窗口大小调整
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  forms = [];
  initBackgroundForms();
}

// 主绘制函数
function draw() {
  // 深蓝色背景
  background("#0d2c54");
  
  // 绘制背景动画
  for (let f of forms) f.run();
  
  // 绘制测验界面
  drawQuizInterface();
  
  // 全屏提示（无文字边框）
  fill(255, 180);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_TINY);
  textAlign(RIGHT, BOTTOM);
  text("按F键切换全屏", width - 20, height - 20);
  textAlign(CENTER, CENTER); // 恢复全局居中
}

// 绘制测验核心界面
function drawQuizInterface() {
  // 半透明白色主面板
  fill(255, 240);
  rect(width/2, height/2, min(width-100, 600), min(height-100, 550), 10);
  
  // 根据状态绘制对应界面
  if (state === "start") drawStart();
  else if (state === "quiz") drawQuiz();
  else if (state === "feedback") drawFeedback();
  else if (state === "result") drawResult();
}

// 开始界面
function drawStart() {
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_TITLE);
  text("測驗", width/2, height/3);
  
  textSize(FONT_SIZE_SMALL);
  text("點擊下方按鈕開始!", width/2, height/2);
  
  // 开始按钮
  let btnX = width/2;
  let btnY = height*2/3 + 25;
  stroke(0); // 按钮保留边框
  fill(mouseOverButton(btnX, btnY, 200, 50) ? 200 : 255);
  rect(btnX, btnY, 200, 50, 10);
  
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  text("開始測驗", btnX, btnY);
}

// 测验界面（答题环节）
function drawQuiz() {
  // 题目标号
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SMALL);
  textAlign(LEFT, CENTER);
  text(`第 ${currentQ+1}/3 題`, width/2 - 250, height/2 - 200);
  textAlign(CENTER, CENTER);
  
  // 题目内容
  let q = currentQuestions[currentQ];
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  text(q.question, width/2, height/2 - 160, min(width-150, 500));
  
  // 选项列表
  let optionY = height/2 - 80;
  let optionHeight = 60;
  let gap = 20;
  let optionWidth = min(500, width - 150);
  
  for (let i = 0; i < q.options.length; i++) {
    let optionX = width/2;
    let optionCenterY = optionY + optionHeight/2;
    
    // 选项框（保留边框）
    stroke(0);
    fill(selectedOption === i ? 200 : (mouseOverButton(optionX, optionCenterY, optionWidth, optionHeight) ? 230 : 255));
    rect(optionX, optionCenterY, optionWidth, optionHeight, 5);
    
    // 选项文字（无文字边框）
    fill(0);
    noStroke(); // 移除文字边框
    textSize(FONT_SIZE_CONTENT);
    text(`${String.fromCharCode(65+i)}. ${q.options[i]}`, optionX, optionCenterY, optionWidth - 40);
    
    optionY += optionHeight + gap;
  }
  
  // 下一題按钮（选中选项后才显示）
  if (selectedOption !== -1) {
    let btnX = width/2;
    let btnY = optionY + 45;
    stroke(0); // 按钮保留边框
    fill(mouseOverButton(btnX, btnY, 200, 50) ? 200 : 255);
    rect(btnX, btnY, 200, 50, 10);
    
    fill(0);
    noStroke(); // 移除文字边框
    textSize(FONT_SIZE_SUBTITLE);
    text("下一題", btnX, btnY);
  }
}

// 反馈界面（答题后显示对错）
function drawFeedback() {
  let q = currentQuestions[currentQ];
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  text(q.question, width/2, height/2 - 140, 350);
  
  // 显示用户选择和正确答案
  fill(100);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_CONTENT);
  text(`你選擇：${String.fromCharCode(65+selectedOption)}. ${q.options[selectedOption]}`, width/2, height/2 - 60);
  text(`正確答案：${String.fromCharCode(65+q.correct)}. ${q.options[q.correct]}`, width/2, height/2 - 30);
  
  // 对错标记（整体下移40px，原Y轴+20 → +60）
  strokeWeight(5);
  if (selectedOption === q.correct) {
    stroke(0, 200, 0);
    noFill();
    ellipse(width/2, height/2 + 60, 80, 80); // 下移40px
  } else {
    stroke(200, 0, 0);
    line(width/2 - 40, height/2 + 40, width/2 + 40, height/2 + 80); // 下移40px
    line(width/2 + 40, height/2 + 40, width/2 - 40, height/2 + 80); // 下移40px
  }
  noStroke();
  
  // 鼓励文字（同步下移40px，原Y轴+80 → +120）
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  feedbackText = selectedOption === q.correct ? 
    ["太棒了！"][floor(random(1))] : 
    ["再試試！"][floor(random(1))];
  text(feedbackText, width/2, height/2 + 120); // 下移40px
  
  // 继续按钮（同步下移40px，原Y轴+145 → +185）
  let btnX = width/2;
  let btnY = height/2 + 185; // 下移40px
  stroke(0); // 按钮保留边框
  fill(mouseOverButton(btnX, btnY, 200, 50) ? 200 : 255);
  rect(btnX, btnY, 200, 50, 10);
  
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  text(currentQ < 2 ? "下一題" : "查看結果", btnX, btnY);
}

// 结果界面
function drawResult() {
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_TITLE);
  text("測驗結果", width/2, height/2 - 120);
  
  textSize(FONT_SIZE_SUBTITLE);
  text(`得分: ${score}/3`, width/2, height/2 - 60);
  
  textSize(FONT_SIZE_CONTENT);
  let feedback = score === 3 ? "太厲害了！全部答對！" : 
                 score === 2 ? "不錯哦！只差一題滿分！" :
                 score === 1 ? "繼續努力，多練習！" : "加油，下次會更好！";
  text(feedback, width/2, height/2 + 20);
  
  // 重新开始按钮
  let btnX = width/2;
  let btnY = height/2 + 105;
  stroke(0); // 按钮保留边框
  fill(mouseOverButton(btnX, btnY, 200, 50) ? 200 : 255);
  rect(btnX, btnY, 200, 50, 10);
  
  fill(0);
  noStroke(); // 移除文字边框
  textSize(FONT_SIZE_SUBTITLE);
  text("再測一次", btnX, btnY);
}

// 鼠标点击事件
function mousePressed() {
  if (state === "start") {
    let btnX = width/2;
    let btnY = height*2/3 + 25;
    if (mouseOverButton(btnX, btnY, 200, 50)) {
      startQuiz();
    }
  } else if (state === "quiz") {
    let q = currentQuestions[currentQ];
    let optionY = height/2 - 80;
    let optionHeight = 60;
    let gap = 20;
    let optionWidth = min(500, width - 150);
    
    // 点击选项
    for (let i = 0; i < q.options.length; i++) {
      let optionX = width/2;
      let optionCenterY = optionY + optionHeight/2;
      if (mouseOverButton(optionX, optionCenterY, optionWidth, optionHeight)) {
        selectedOption = i;
        userAnswers[currentQ] = i;
        return;
      }
      optionY += optionHeight + gap;
    }
    
    // 点击下一題按钮
    if (selectedOption !== -1) {
      let btnX = width/2;
      let btnY = optionY + 45;
      if (mouseOverButton(btnX, btnY, 200, 50)) {
        state = "feedback";
      }
    }
  } else if (state === "feedback") {
    let btnX = width/2;
    let btnY = height/2 + 185; // 按钮Y轴同步下移40px，与界面匹配
    if (mouseOverButton(btnX, btnY, 200, 50)) {
      if (currentQ < 2) {
        currentQ++;
        selectedOption = -1;
        state = "quiz";
      } else {
        calculateScore();
        state = "result";
      }
    }
  } else if (state === "result") {
    let btnX = width/2;
    let btnY = height/2 + 105;
    if (mouseOverButton(btnX, btnY, 200, 50)) {
      selectedOption = -1;
      state = "start";
    }
  }
}

// 辅助函数：判断鼠标是否在按钮/选项上
function mouseOverButton(x, y, w, h) {
  return mouseX > x - w/2 && mouseX < x + w/2 &&
         mouseY > y - h/2 && mouseY < y + h/2;
}

// 开始测验（随机抽3题）
function startQuiz() {
  currentQuestions = [];
  userAnswers = [];
  currentQ = 0;
  selectedOption = -1;
  score = 0;
  
  let usedIndices = [];
  while (currentQuestions.length < 3) {
    let r = floor(random(questions.length));
    if (!usedIndices.includes(r)) {
      usedIndices.push(r);
      currentQuestions.push(questions[r]);
    }
  }
  state = "quiz";
}

// 计算分数
function calculateScore() {
  score = 0;
  for (let i = 0; i < 3; i++) {
    if (userAnswers[i] === currentQuestions[i].correct) score++;
  }
}

// 背景图形类（完整无缺失）
class Form01 {
  constructor(x, y, w) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.ang = int(random(4)) * TAU/4;
    this.off = 0;
    this.t = -int(random(1000));
    this.d = this.w * random(0.1, 0.5);
    this.col = random(colors);
  }
  show() {
    push();
    translate(this.x, this.y);
    rotate(this.ang);
    noFill();
    stroke(this.col);
    circle(this.off, 0, this.d);
    pop();
  }
  move() {
    if (this.t > 0 && this.t < 60) this.off = sin(this.t * 0.2) * this.w * 0.02;
    this.t++;
    if (this.t > 1000) this.t = -int(random(1000));
  }
  run() { this.show(); this.move(); }
}

class Form02 extends Form01 {
  constructor(x, y, w) {
    super(x, y, w);
    this.a = 0;
    this.amp = this.w * random(0.1, 0.3);
  }
  show() {
    push();
    translate(this.x, this.y);
    rotate(this.ang);
    noFill();
    stroke(this.col);
    beginShape();
    for (let y = -this.w/2; y < this.w/2; y += 5) {
      vertex(sin(y*0.1 + this.a) * this.amp, y);
    }
    endShape();
    pop();
  }
  move() { this.a += 0.05; }
}

class Form03 extends Form01 {
  constructor(x, y, w) {
    super(x, y, w);
    this.rot = 0;
    this.speed = random(-0.03, 0.03);
    this.size = this.w * random(0.2, 0.6);
  }
  show() {
    push();
    translate(this.x, this.y);
    rotate(this.rot);
    noFill();
    stroke(this.col);
    square(0, 0, this.size);
    pop();
  }
  move() { this.rot += this.speed; }
}

class Form04 extends Form01 {
  constructor(x, y, w) {
    super(x, y, w);
    this.scale = 1;
    this.dir = random() > 0.5 ? 0.01 : -0.01;
    this.maxScale = random(1.2, 1.5);
    this.minScale = random(0.7, 0.9);
  }
  show() {
    push();
    translate(this.x, this.y);
    scale(this.scale);
    noFill();
    stroke(this.col);
    triangle(-this.w/4, this.w/4, 0, -this.w/4, this.w/4, this.w/4);
    pop();
  }
  move() {
    this.scale += this.dir;
    if (this.scale > this.maxScale || this.scale < this.minScale) {
      this.dir *= -1;
    }
  }
}

class Form05 extends Form01 {
  constructor(x, y, w) {
    super(x, y, w);
    this.alpha = random(100, 200);
    this.alphaDir = random() > 0.5 ? 2 : -2;
  }
  show() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(red(this.col), green(this.col), blue(this.col), this.alpha);
    ellipse(0, 0, this.w * 0.3);
    pop();
  }
  move() {
    this.alpha += this.alphaDir;
    if (this.alpha > 200 || this.alpha < 50) {
      this.alphaDir *= -1;
    }
  }
}