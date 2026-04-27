document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Animation Observer (Fade-in elements)
    const faders = document.querySelectorAll('.fade-in');
    
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target); // Stop observing once it appears
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // 2. Smooth Scrolling for Navbar Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if(target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 3. Form Submission Handling (Simulating Webhook/n8n Integration)
    const form = document.getElementById('lead-form');
    const msgContainer = document.getElementById('form-message');
    const msgText = document.getElementById('form-message-text');

    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent page reload
        
        const name = document.getElementById('name').value;
        const company = document.getElementById('company').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;

        const btn = form.querySelector('button');
        const originalText = btn.innerHTML;
        
        // UI Change to show loading state
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Conectando...';
        btn.disabled = true;
        
        // Simulating the delay of a Webhook Call (n8n, Make, Zapier)
        setTimeout(() => {
            
            /* 
            =============================================================
            AQUI ENTRA A INTEGRAÇÃO REAL COM SEU N8N / MAKE
            =============================================================
            Para ligar isso, basta descomentar o código abaixo e colocar
            a URL do Webhook do seu fluxo do n8n.
            
            fetch('https://seu-n8n.com/webhook/lead-novo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    nome: name, 
                    empresa: company,
                    email: email,
                    telefone: phone,
                    origem: "Landing Page NexaFlow"
                })
            }).then(response => console.log('Lead enviado ao CRM!'));
            =============================================================
            */
            
            // Success State
            form.reset();
            btn.innerHTML = originalText;
            btn.disabled = false;
            
            msgText.textContent = `${name.split(' ')[0]}, seu lead foi registrado! Um especialista da NexaFlow vai te chamar no WhatsApp (${phone}) em instantes.`;
            msgContainer.classList.remove('hidden');
            
            // Hide success message after 7 seconds
            setTimeout(() => {
                msgContainer.classList.add('hidden');
            }, 7000);
            
            // Optional: Automatically redirect the user to WhatsApp after submitting
            // window.open(`https://wa.me/5511999999999?text=Oi, acabei de preencher o formulário no site. Sou da empresa ${company}!`, '_blank');
            
        }, 1500); // 1.5s simulated delay
    });

    // 4. Custom VSL Player Logic - MP3 Neural Audio (pt-BR-AntonioNeural)
    const vslStart = document.getElementById('vsl-start');
    const vslSubs = document.getElementById('vsl-subs');
    const vslBar = document.getElementById('vsl-bar');
    const slides = document.querySelectorAll('.vsl-slide');
    const vslBgAudio = document.getElementById('vsl-audio');

    if (vslStart) {
        // Script: define qual slide mostrar, legenda e arquivo MP3 de narração
        // A transição de cena ocorre na fala anterior, preparando o fundo para a próxima
        const script = [
            { slide: 0, text: "Neste exato segundo, enquanto você pisca...",                                              mp3: "assets/narration/narr_00.mp3" },
            { slide: 0, text: "o seu melhor concorrente acabou de roubar uma venda sua.",                                 mp3: "assets/narration/narr_01.mp3" },
            { slide: 1, text: "Não porque ele tem um produto melhor.",                                                    mp3: "assets/narration/narr_02.mp3" },
            { slide: 1, text: "Mas porque o sistema dele é mais rápido.",                                                 mp3: "assets/narration/narr_03.mp3" },
            { slide: 1, text: "Enquanto o seu time demora horas para responder...",                                       mp3: "assets/narration/narr_04.mp3" },
            { slide: 2, text: "a Inteligência Artificial dele já atendeu, qualificou e fechou.",                          mp3: "assets/narration/narr_05.mp3" },
            { slide: 3, text: "Bem-vindo à NexaFlow. Nós não vendemos curativos...",                                      mp3: "assets/narration/narr_06.mp3" },
            { slide: 3, text: "Nós construímos máquinas de vendas.",                                                      mp3: "assets/narration/narr_07.mp3" },
            { slide: 4, text: "Um robô funcionário que trabalha 24 horas por dia, integrado ao seu CRM.",                 mp3: "assets/narration/narr_08.mp3" },
            { slide: 4, text: "A era do trabalho braçal acabou.",                                                         mp3: "assets/narration/narr_09.mp3" },
            { slide: 4, text: "Agende o seu diagnóstico gratuito abaixo. Deixe a NexaFlow automatizar o seu sucesso.",   mp3: "assets/narration/narr_10.mp3" },
        ];

        // Pré-carrega todos os MP3s para eliminar delay na reprodução
        const audioCache = script.map(item => {
            const a = new Audio(item.mp3);
            a.preload = 'auto';
            a.load();
            return a;
        });

        let currentIndex = 0;
        let isPlaying = false;
        let progressInterval = null;
        let totalElapsed = 0;
        let totalDuration = 0; // será calculado quando os áudios carregarem

        function showSlide(index) {
            slides.forEach((s, i) => {
                s.classList.toggle('active', i === index);
            });
        }

        function showLegenda(text) {
            vslSubs.style.opacity = '0';
            setTimeout(() => {
                vslSubs.textContent = text;
                vslSubs.style.opacity = text ? '1' : '0';
            }, 200);
        }

        function playStep(index) {
            if (index >= script.length) {
                finalizarVSL();
                return;
            }

            const step = script[index];
            const audio = audioCache[index];

            showSlide(step.slide);
            showLegenda(step.text);

            audio.currentTime = 0;
            audio.volume = 1.0;

            // Pausa a música de fundo durante a fala e retoma depois
            if (vslBgAudio) vslBgAudio.volume = 0.06;

            audio.play().catch(() => {});

            audio.onended = () => {
                currentIndex++;
                if (vslBgAudio) vslBgAudio.volume = 0.15;
                // Pequena pausa natural entre as falas (300ms)
                setTimeout(() => playStep(currentIndex), 300);
            };
        }

        function finalizarVSL() {
            isPlaying = false;
            clearInterval(progressInterval);
            showLegenda('');
            if (vslBgAudio) { vslBgAudio.pause(); vslBgAudio.currentTime = 0; }

            // Mostra botão Replay
            vslStart.style.display = 'flex';
            setTimeout(() => vslStart.style.opacity = '1', 50);
            vslStart.querySelector('span').textContent = 'REPLAY VÍDEO';
            vslBar.style.width = '100%';
        }

        // Barra de progresso baseada no tempo total de narração
        function iniciarProgressBar() {
            // Estima a duração total somando a duração de cada áudio
            const durations = audioCache.map(a => a.duration || 3.5); // fallback 3.5s
            totalDuration = durations.reduce((a, b) => a + b, 0) * 1000;
            totalElapsed = 0;

            progressInterval = setInterval(() => {
                totalElapsed += 50;
                const pct = Math.min((totalElapsed / (totalDuration || 40000)) * 100, 100);
                vslBar.style.width = pct + '%';
            }, 50);
        }

        vslStart.addEventListener('click', () => {
            if (isPlaying) return;
            isPlaying = true;
            currentIndex = 0;

            // Oculta tela de play
            vslStart.style.opacity = '0';
            setTimeout(() => vslStart.style.display = 'none', 500);

            // Inicia música de fundo
            if (vslBgAudio) {
                vslBgAudio.volume = 0.15;
                vslBgAudio.play().catch(() => {});
            }

            iniciarProgressBar();
            playStep(0);
        });
    }
});
