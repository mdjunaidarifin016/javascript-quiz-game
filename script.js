const startScreen = document.getElementById('start-screen')
const quizScreen = document.getElementById('quiz-screen')
const resultScreen = document.getElementById('result-screen')
const startBtn = document.getElementById('start-btn')
const questionText = document.getElementById('question-text')
const currentQuestionSpan = document.getElementById('current-question')
const totalQuestionsSpan = document.getElementById('total-questions')
const scoreSpan = document.getElementById('score')
const answersContainer = document.getElementById('answers-container')
const progressBar = document.getElementById('progress')
const finalScoreSpan = document.getElementById('final-score')
const maxScoreSpan = document.getElementById('max-score')
const resultMsg = document.getElementById('result-message')
const restartBtn = document.getElementById('restart-btn')

let quizQuestions = [];
function suffleArray(array) {
    for (i=array.length-1;i>0;i--){
        const j = Math.floor(Math.random()*(i+1));
        [array[i],array[j]]=[array[j],array[i]]
    }
    return array
}
const url = 'https://opentdb.com/api.php?amount=10&type=multiple'
async function getQuestions() {
    // Validate response...
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Failed to fetch questions");
        }
        const data = await response.json();
        if (data.response_code !== 0) {
            throw new Error("API returned an error");
        }
        quizQuestions = data.results.map(problem => {
            const correct_answer = { text: problem.correct_answer, correct: true }
            const incorrect_answers = problem.incorrect_answers.map(wrongAnswer => {
                return { text: wrongAnswer, correct: false }
            })
            return {
                question: problem.question,
                answers: suffleArray([
                    correct_answer,
                    ...incorrect_answers
                ])
            }
        })
        totalQuestionsSpan.textContent = quizQuestions.length;
        maxScoreSpan.textContent = quizQuestions.length;
    } catch (error) {
        console.log("Something went wrong:", error)
    }
}

function shuffleQuestions() {
    quizQuestions.sort(() => Math.random() - 0.5)
}

let currentQuestionIndex = 0;
let score = 0;
let answerDisabled = false;

startBtn.addEventListener('click', async () => {
    await getQuestions();
    startQuiz()
})


function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    shuffleQuestions()
    scoreSpan.textContent = score;
    startScreen.classList.remove('active');
    quizScreen.classList.add('active');
    showQuestion();
}
const showQuestion = () => {
    answerDisabled = false;
    const currentQuestion = quizQuestions[currentQuestionIndex]
    currentQuestionSpan.textContent = currentQuestionIndex + 1;
    const progressPercent = (currentQuestionIndex / quizQuestions.length) * 100
    progressBar.style.width = progressPercent + '%';
    questionText.textContent = currentQuestion.question;
    //answers
    answersContainer.innerHTML = '';
    currentQuestion.answers.forEach((answer) => {
        const button = document.createElement('button')
        button.innerText = answer.text
        button.classList.add('answer-btn')
        button.dataset.correct = answer.correct
        answersContainer.appendChild(button)
        button.addEventListener('click', selectAnswer)
    })
}

function selectAnswer(event) {
    if (answerDisabled) {
        return
    }
    answerDisabled = true;
    const selectedButton = event.target;
    const isCorrect = selectedButton.dataset.correct === 'true';
    Array.from(answersContainer.children).forEach(button => {
        if (button.dataset.correct === 'true') {
            button.classList.add('correct')
        } else if (button === selectedButton) {
            button.classList.add('incorrect')
        }
    })
    if (isCorrect) {
        score++;
        scoreSpan.textContent = score;
    }
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) {
            showQuestion()
        } else {
            showResults()
        }
    }, 1000);
}

function showResults() {
    quizScreen.classList.remove('active')
    resultScreen.classList.add('active')
    finalScoreSpan.textContent = score;
    const percentage = (score / quizQuestions.length) * 100;
    if (percentage === 100) {
        resultMsg.textContent = "Perfect ! You're a genius"
    } else if (percentage >= 80) {
        resultMsg.textContent = "Great job ! You know your stuff !"
    } else if (percentage >= 60) {
        resultMsg.textContent = "Good effort ! Keep learning"
    } else if (percentage >= 50) {
        resultMsg.textContent = "Keep studying! You'll get better"
    } else {
    resultMsg.textContent = "Don't give up! Keep practicing and you'll improve.";
}
}

restartBtn.addEventListener('click', () => {
    resultScreen.classList.remove('active');
    startQuiz()
})