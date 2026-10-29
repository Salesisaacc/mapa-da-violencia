# Regras de movimento do projeto

- Use Lenis para controlar o scroll suave da página.
- Use GSAP para animar elementos, texto e transições visuais.
- Integre `ScrollTrigger.update` ao evento de scroll do Lenis e mantenha ambos sincronizados pelo ticker do GSAP.
- Registre plugins GSAP no componente que os utiliza e limpe contextos, timelines e instâncias no unmount.
- Use `power3.out` ou `expo.out` para entradas e saídas; preserve duração mínima de 0,6s para movimentos visíveis.
- Respeite `prefers-reduced-motion` e mantenha a navegação previsível em todas as larguras.
- Não altere a apresentação desktop ao corrigir comportamento mobile.
