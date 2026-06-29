/* -------------------------------------------------------------
 * People's Choice Driving Academy JavaScript Core
 * Handles responsive interactions, the reactive Price Calculator,
 * K53 practice quiz logic, testimonial slides, and booking engine wizard.
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Mobile Menu Drawer Navigation
  // ==========================================
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close menu when a navigation item is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        navMenu.classList.remove('open');
        
        // Remove active class from all links and add to clicked
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  // Active link highlighter on scroll
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 120; // offset header height

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    if (current) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    }
  });


  // ==========================================
  // 2. Reactive Price & Package Calculator
  // ==========================================
  const codeCards = document.querySelectorAll('.code-option-card');
  const lessonSlider = document.getElementById('lesson-slider');
  const lessonCountVal = document.getElementById('lesson-count-val');
  const addonLearners = document.getElementById('addon-learners');
  const addonCarhire = document.getElementById('addon-carhire');
  const addonLearnersCard = document.getElementById('addon-learners-card');
  const addonCarhireCard = document.getElementById('addon-carhire-card');
  
  const invoiceDate = document.getElementById('invoice-date');
  const invoiceItems = document.getElementById('invoice-items');
  const discountRow = document.getElementById('discount-row');
  const grandTotal = document.getElementById('grand-total');
  const applyPackageBtn = document.getElementById('apply-package-btn');

  // Rates definition
  const baseRates = {
    'code8-manual': { name: 'Code 8 Manual', rate: 200 },
    'code8-auto': { name: 'Code 8 Automatic', rate: 220 },
    'code10': { name: 'Code 10 C1 Truck', rate: 250 },
    'code14': { name: 'Code 14 EC Trailer', rate: 400 }
  };

  const addonRates = {
    learners: 300,
    carhire: 650
  };

  let selectedCode = 'code8-manual';

  // Format currency helper
  function formatZAR(amount) {
    return 'R' + amount.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Set invoice date to today
  if (invoiceDate) {
    const today = new Date();
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    invoiceDate.textContent = today.toLocaleDateString('en-ZA', options);
  }

  // Function to calculate and update pricing UI
  function updatePricing() {
    if (!lessonSlider) return;
    
    const lessonCount = parseInt(lessonSlider.value);
    lessonCountVal.textContent = lessonCount;
    
    const baseInfo = baseRates[selectedCode];
    const baseSubtotal = baseInfo.rate * lessonCount;
    
    let html = `
      <tr>
        <td>${baseInfo.name} Training (${lessonCount} Hour${lessonCount > 1 ? 's' : ''})<br><small>${formatZAR(baseInfo.rate)} per hour</small></td>
        <td class="text-right">${formatZAR(baseSubtotal)}</td>
      </tr>
    `;

    let addonSubtotal = 0;
    
    // Addon 1: Learners
    if (addonLearners && addonLearners.checked) {
      addonSubtotal += addonRates.learners;
      addonLearnersCard.classList.add('active');
      html += `
        <tr>
          <td>K53 Learner's Theory Class<br><small>Study material & prep mock test</small></td>
          <td class="text-right">${formatZAR(addonRates.learners)}</td>
        </tr>
      `;
    } else if (addonLearnersCard) {
      addonLearnersCard.classList.remove('active');
    }

    // Addon 2: Car hire
    if (addonCarhire && addonCarhire.checked) {
      addonSubtotal += addonRates.carhire;
      addonCarhireCard.classList.add('active');
      html += `
        <tr>
          <td>DLTC Test-Day Vehicle Hire<br><small>Dual-control vehicle delivered to testing yard</small></td>
          <td class="text-right">${formatZAR(addonRates.carhire)}</td>
        </tr>
      `;
    } else if (addonCarhireCard) {
      addonCarhireCard.classList.remove('active');
    }

    invoiceItems.innerHTML = html;

    // Discount tier: 10% off the base training if 20 lessons or more
    let discount = 0;
    if (lessonCount >= 20) {
      discount = baseSubtotal * 0.10;
      discountRow.querySelector('.discount-val').textContent = '-' + formatZAR(discount);
      discountRow.classList.remove('d-none');
    } else {
      discountRow.classList.add('d-none');
    }

    const finalTotal = baseSubtotal + addonSubtotal - discount;
    grandTotal.textContent = formatZAR(finalTotal);

    // Save final package parameters to trigger wizard sync
    applyPackageBtn.dataset.code = selectedCode;
    applyPackageBtn.dataset.lessons = lessonCount;
    applyPackageBtn.dataset.total = formatZAR(finalTotal);
  }

  // Set up event listeners for inputs
  if (lessonSlider) {
    lessonSlider.addEventListener('input', updatePricing);
  }
  if (addonLearners) {
    addonLearners.addEventListener('change', updatePricing);
  }
  if (addonCarhire) {
    addonCarhire.addEventListener('change', updatePricing);
  }

  codeCards.forEach(card => {
    card.addEventListener('click', () => {
      codeCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedCode = card.dataset.value;
      updatePricing();
    });
  });

  // Quick Select from K53 Codes Cards
  const selectCodeBtns = document.querySelectorAll('.select-code-btn');
  selectCodeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const codeType = btn.dataset.code;
      // Map to code selector value
      let selectorVal = 'code8-manual';
      if (codeType === 'code8') selectorVal = 'code8-manual';
      else if (codeType === 'code10') selectorVal = 'code10';
      else if (codeType === 'code14') selectorVal = 'code14';

      const matchingCard = document.querySelector(`.code-option-card[data-value="${selectorVal}"]`);
      if (matchingCard) {
        matchingCard.click();
      }
    });
  });

  // Apply Package Button logic (links pricing output directly to booking wizard)
  if (applyPackageBtn) {
    applyPackageBtn.addEventListener('click', () => {
      const codeSelect = document.getElementById('book-code');
      const lessonsInput = document.getElementById('book-lessons');

      if (codeSelect && lessonsInput) {
        codeSelect.value = applyPackageBtn.dataset.code;
        lessonsInput.value = applyPackageBtn.dataset.lessons;
      }
    });
  }

  // Initialize initial pricing view
  updatePricing();


  // ==========================================
  // 3. K53 Practice Quiz Engine
  // ==========================================
  const quizQuestions = [
    {
      text: "What does a flashing red traffic signal at an intersection mean?",
      options: [
        "Yield to traffic coming from the right only.",
        "Stop completely and treat it as a four-way stop intersection.",
        "Proceed with caution without stopping if the road is clear."
      ],
      correct: 1,
      explanation: "K53 standard requires you to come to a complete stop at a flashing red light and proceed only when safe, treating it exactly like a stop sign."
    },
    {
      text: "What is the minimum safe following distance you must maintain behind another vehicle in dry conditions?",
      options: [
        "At least 1 car length for every 20 km/h.",
        "At least 2 seconds behind the vehicle ahead.",
        "Exactly 3 meters behind the car in front."
      ],
      correct: 1,
      explanation: "The K53 standard teaches the '2-second rule' for dry road conditions, which must be increased to 3 or 4 seconds in wet or dark conditions."
    },
    {
      text: "Under K53 rules, when are you allowed to hold your steering wheel with only one hand?",
      options: [
        "Only when you are changing gears, operating console controls, or giving hand signals.",
        "Whenever driving on straight freeways with low traffic volumes.",
        "When turning tight corners to get extra turning leverage."
      ],
      correct: 0,
      explanation: "K53 guidelines dictate keeping both hands on the wheel in the 'ten-to-two' or 'quarter-to-three' positions at all times, except when temporarily operating controls."
    },
    {
      text: "What is the legal blood alcohol limit for a standard, non-professional driver in South Africa?",
      options: [
        "Less than 0.08g per 100ml of blood.",
        "Strictly 0.00g (Zero tolerance under all conditions).",
        "Less than 0.05g per 100ml of blood."
      ],
      correct: 2,
      explanation: "For regular drivers, the legal blood alcohol limit is under 0.05g/100ml. For professional drivers (like Code 10/14 with PrDP), the limit is under 0.02g/100ml."
    },
    {
      text: "What does a round blue sign with a white bicycle symbol indicate?",
      options: [
        "A warning that cyclists might be crossing the road ahead.",
        "A mandatory track or lane reserved strictly for cyclists.",
        "Bicycles are prohibited from entering this particular road."
      ],
      correct: 1,
      explanation: "A round blue sign indicates a mandatory instruction. A white bicycle on this blue background tells you that the path is reserved for cyclists only."
    }
  ];

  let currentQuestionIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  const quizStartCard = document.getElementById('quiz-start-state');
  const quizQuestionCard = document.getElementById('quiz-question-state');
  const quizResultsCard = document.getElementById('quiz-results-state');

  const startQuizBtn = document.getElementById('start-quiz-btn');
  const restartQuizBtn = document.getElementById('restart-quiz-btn');
  const nextQuestionBtn = document.getElementById('next-question-btn');
  
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const quizFeedback = document.getElementById('quiz-feedback');
  const feedbackIcon = document.getElementById('feedback-icon');
  const feedbackTitle = document.getElementById('feedback-title');
  const feedbackExplanation = document.getElementById('feedback-explanation');
  
  const currentQNum = document.getElementById('current-q-num');
  const currentQuizScore = document.getElementById('current-quiz-score');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const finalScoreVal = document.getElementById('final-score-val');
  
  const resultsIcon = document.getElementById('results-icon');
  const resultsTitle = document.getElementById('results-title');
  const resultsSummary = document.getElementById('results-summary');

  function startQuiz() {
    quizStartCard.classList.remove('active');
    quizResultsCard.classList.remove('active');
    quizQuestionCard.classList.add('active');
    
    currentQuestionIndex = 0;
    quizScore = 0;
    loadQuestion();
  }

  function loadQuestion() {
    quizAnswered = false;
    quizFeedback.classList.add('d-none');
    
    // Clear option list
    optionsContainer.innerHTML = '';
    
    const q = quizQuestions[currentQuestionIndex];
    questionText.textContent = q.text;
    currentQNum.textContent = currentQuestionIndex + 1;
    currentQuizScore.textContent = quizScore;
    
    // Progress fill
    const progressPercent = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    quizProgressFill.style.width = progressPercent + '%';

    // Render options
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="opt-bullet mr-2"><strong>${String.fromCharCode(65 + idx)}</strong></span> ${opt}`;
      btn.addEventListener('click', () => selectOption(idx));
      optionsContainer.appendChild(btn);
    });
  }

  function selectOption(selectedIndex) {
    if (quizAnswered) return;
    quizAnswered = true;
    
    const q = quizQuestions[currentQuestionIndex];
    const buttons = optionsContainer.querySelectorAll('.quiz-opt-btn');
    
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex) {
        btn.classList.add('incorrect');
      }
    });

    // Update feedback panel
    quizFeedback.className = 'quiz-feedback-box';
    if (selectedIndex === q.correct) {
      quizScore++;
      quizFeedback.classList.add('feedback-correct');
      feedbackIcon.innerHTML = '<i class="fa-solid fa-circle-check text-green"></i>';
      feedbackTitle.textContent = 'Correct Answer!';
      feedbackTitle.className = 'feedback-status text-green';
    } else {
      quizFeedback.classList.add('feedback-incorrect');
      feedbackIcon.innerHTML = '<i class="fa-solid fa-circle-xmark text-red"></i>';
      feedbackTitle.textContent = 'Incorrect!';
      feedbackTitle.className = 'feedback-status text-red';
    }

    feedbackExplanation.textContent = q.explanation;
    quizFeedback.classList.remove('d-none');
    
    // Dynamically show results or next question label
    if (currentQuestionIndex === quizQuestions.length - 1) {
      nextQuestionBtn.innerHTML = 'See Quiz Results <i class="fa-solid fa-square-poll-vertical"></i>';
    } else {
      nextQuestionBtn.innerHTML = 'Next Question <i class="fa-solid fa-arrow-right"></i>';
    }
  }

  function nextQuestion() {
    if (currentQuestionIndex === quizQuestions.length - 1) {
      showResults();
    } else {
      currentQuestionIndex++;
      loadQuestion();
    }
  }

  function showResults() {
    quizQuestionCard.classList.remove('active');
    quizResultsCard.classList.add('active');
    
    finalScoreVal.textContent = `${quizScore} / ${quizQuestions.length}`;
    
    const passThreshold = 4; // 80% K53 standard passing mark
    
    if (quizScore >= passThreshold) {
      resultsIcon.innerHTML = '<i class="fa-solid fa-trophy text-amber"></i>';
      resultsIcon.style.color = '#fbbf24';
      resultsTitle.textContent = 'Congratulations! You Passed!';
      resultsSummary.textContent = `Excellent score! You got ${quizScore} out of ${quizQuestions.length} correct. You demonstrate strong familiarity with South African K53 road safety protocols. Let's practice these in a real car!`;
    } else {
      resultsIcon.innerHTML = '<i class="fa-solid fa-circle-exclamation text-red"></i>';
      resultsIcon.style.color = '#ef4444';
      resultsTitle.textContent = 'Keep Studying!';
      resultsSummary.textContent = `You scored ${quizScore} out of ${quizQuestions.length} correct. K53 departments require a minimum score of 80% to pass. Review local road safety rules and try the challenge again!`;
    }
  }

  // Quiz Event Listeners
  if (startQuizBtn) startQuizBtn.addEventListener('click', startQuiz);
  if (restartQuizBtn) restartQuizBtn.addEventListener('click', startQuiz);
  if (nextQuestionBtn) nextQuestionBtn.addEventListener('click', nextQuestion);


  // ==========================================
  // 4. Testimonials Success Stories Carousel
  // ==========================================
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.carousel-indicators .indicator');
  const prevBtn = document.querySelector('.carousel-btn.btn-prev');
  const nextBtn = document.querySelector('.carousel-btn.btn-next');
  let activeSlideIndex = 0;
  let carouselInterval;

  function showSlide(index) {
    if (testimonialCards.length === 0) return;
    
    // Bounds wrap
    if (index >= testimonialCards.length) activeSlideIndex = 0;
    else if (index < 0) activeSlideIndex = testimonialCards.length - 1;
    else activeSlideIndex = index;

    // Toggle active state classes
    testimonialCards.forEach((card, idx) => {
      card.classList.remove('active');
      if (idx === activeSlideIndex) {
        card.classList.add('active');
      }
    });

    dots.forEach((dot, idx) => {
      dot.classList.remove('active');
      if (idx === activeSlideIndex) {
        dot.classList.add('active');
      }
    });
  }

  function nextSlide() {
    showSlide(activeSlideIndex + 1);
  }

  function prevSlide() {
    showSlide(activeSlideIndex - 1);
  }

  function startAutoCycle() {
    clearInterval(carouselInterval);
    carouselInterval = setInterval(nextSlide, 8000); // cycle every 8s
  }

  if (nextBtn && prevBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      startAutoCycle(); // reset timer
    });

    prevBtn.addEventListener('click', () => {
      prevSlide();
      startAutoCycle(); // reset timer
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        showSlide(idx);
        startAutoCycle(); // reset timer
      });
    });

    startAutoCycle();
  }


  // ==========================================
  // 5. Booking Wizard Engine Form
  // ==========================================
  const bookingForm = document.getElementById('booking-wizard');
  const modalBackdrop = document.getElementById('booking-modal');
  const closeModalBtn = document.getElementById('close-booking-modal-btn');
  
  // Modal Fields
  const receiptName = document.getElementById('receipt-name');
  const receiptCode = document.getElementById('receipt-code');
  const receiptBranch = document.getElementById('receipt-branch');
  const receiptLessons = document.getElementById('receipt-lessons');
  const receiptTotal = document.getElementById('receipt-total');
  const receiptDate = document.getElementById('receipt-date');

  // Set booking min date to today
  const startDateInput = document.getElementById('book-start-date');
  if (startDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    startDateInput.min = tomorrow.toISOString().split('T')[0];
    startDateInput.value = tomorrow.toISOString().split('T')[0];
  }

  if (bookingForm && modalBackdrop) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Read form data
      const name = document.getElementById('book-name').value;
      const phone = document.getElementById('book-phone').value;
      const codeSelect = document.getElementById('book-code');
      const selectedText = codeSelect.options[codeSelect.selectedIndex].text;
      const branchSelect = document.getElementById('book-branch');
      const selectedBranch = branchSelect.options[branchSelect.selectedIndex].text;
      const lessons = parseInt(document.getElementById('book-lessons').value);
      const dateVal = document.getElementById('book-start-date').value;

      // Estimate total fee matching pricing logic
      const codeVal = codeSelect.value;
      const baseInfo = baseRates[codeVal];
      let subtotal = baseInfo.rate * lessons;
      
      // Mirror slider discount
      if (lessons >= 20) {
        subtotal = subtotal * 0.90;
      }
      
      // Auto add theory class/car hire logic estimation based on calculator checked status
      let addonsTotal = 0;
      if (addonLearners && addonLearners.checked && codeVal === selectedCode) {
        addonsTotal += addonRates.learners;
      }
      if (addonCarhire && addonCarhire.checked && codeVal === selectedCode) {
        addonsTotal += addonRates.carhire;
      }
      
      const totalAmountVal = subtotal + addonsTotal;

      // Populate Receipt Details
      receiptName.textContent = name;
      receiptCode.textContent = selectedText;
      receiptBranch.textContent = selectedBranch;
      receiptLessons.textContent = `${lessons} Hour${lessons > 1 ? 's' : ''}`;
      receiptTotal.textContent = formatZAR(totalAmountVal);
      
      // Format start date beautifully
      const startD = new Date(dateVal);
      const options = { day: '2-digit', month: 'short', year: 'numeric' };
      receiptDate.textContent = startD.toLocaleDateString('en-ZA', options);

      // Open Modal Drawer
      modalBackdrop.classList.remove('d-none');
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      modalBackdrop.classList.add('d-none');
      if (bookingForm) {
        bookingForm.reset();
        
        // Reset slider to sync
        if (lessonSlider) {
          lessonSlider.value = 10;
          updatePricing();
        }
      }
    });
  }


  // ==========================================
  // 6. FAQ Accordion Panels
  // ==========================================
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const isExpanded = header.getAttribute('aria-expanded') === 'true';
      const content = header.nextElementSibling;
      
      // Close other accordions
      accordionHeaders.forEach(h => {
        h.setAttribute('aria-expanded', 'false');
        h.nextElementSibling.style.maxHeight = null;
      });

      if (!isExpanded) {
        header.setAttribute('aria-expanded', 'true');
        // Smooth slide expansion
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });

});
