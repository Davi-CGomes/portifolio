import React, { useEffect } from 'react'
import { initializePortfolioScene } from './portfolioScene.js'
import './styles.css'

// A apresentação, os projetos e a galáxia compartilham a cena de rolagem.
function Header() {
  return (<><header id={"sobre"}><a className={"brand"} href={"#sobre"} aria-label={"Davi Gomes"}><i className={"mark"}></i><b>Davi Gomes</b></a>
<nav><a href={"#projetos"}>Projetos</a><a href={"#experiencia"}>Experiência</a><a href={"#contato"}>Contato</a></nav></header>
</>)
}

function OrbitalExperience() {
  useEffect(() => {
    initializePortfolioScene()
  }, [])
  return (<main>
<section className={"story"}>
<div className={"experiment"} id={"orbital"}>
<canvas id={"sky"} aria-hidden={"true"}></canvas>
<div className={"stage"}>
<div className={"bio"}>
<span className={"mono"}>Desenvolvedor full stack</span>
<h1>Davi<br />Gomes<em>.</em></h1>
<p>Sou de Petrolina, Pernambuco, e curso Ciência da Computação na FACAPE. No Autocenter APP, desenvolvo sistemas para oficinas.</p>
<p>Nos meus projetos, investigo como redes neurais aprendem a tomar decisões e analiso dados sobre a minha região.</p>
<nav>
<a href={"https://github.com/Davi-CGomes"}>GitHub</a>
<a href={"https://linkedin.com/in/davicgomes"}>LinkedIn</a>
<a download={"Davi-Gomes-Curriculo.pdf"} href={"assets/curriculo.pdf"}>Baixar currículo</a>
</nav>
</div>
<img id={"portrait"} src={"assets/imagem-1.png"} alt={"Davi Cordeiro Gomes"} style={{position:'absolute',width:'1px',height:'1px',clipPath:'inset(50%)'}} />
<div className={"art"}>
<div className={"hint"}><span>Arraste o alvo · Clique em A ou B</span><button id={"restart"}>Relançar</button></div>
<canvas aria-label={"Campo gravitacional 3D com dois agentes. Arraste ou use as setas para girar."} tabIndex={"0"}></canvas>
<div className={"score"} aria-live={"polite"}>
<div><button aria-pressed={"false"} aria-controls={"brain"}>Agente A</button><b></b><small></small></div>
<canvas id={"history"} aria-label={"Distância mínima ao alvo nas 100 gerações. Quanto mais baixo, melhor."} title={"Distância mínima por geração · clique para comparar"}></canvas>
<div><button aria-pressed={"false"} aria-controls={"brain"}>Agente B</button><b></b><small></small></div>
</div></div>
<section id={"brain"} hidden={true}>
<header><span></span><button aria-label={"Fechar rede neural"}>×</button></header>
<canvas id={"network"} aria-label={"Quatro entradas, quatro neurônios intermediários e dois motores"}></canvas>
<strong></strong>
<p>O brilho indica a ativação de cada neurônio. Linhas contínuas aumentam o sinal e tracejadas o reduzem.</p>
</section>
<div className={"intro"}><h3>Navegação orbital</h3>
<p>Criei esta simulação para mostrar a seleção de redes neurais em um campo gravitacional. Duas sondas tentam chegar ao mesmo alvo usando o mínimo de combustível.</p>
<p>Arraste a mira para começar uma nova série de 100 gerações. Clique em uma sonda para ver como a rede controla os motores.</p>
<details><summary>Como funciona a simulação?</summary>
<p>As sondas partem em sentidos opostos. A rede usa a distância ao alvo, a velocidade, a gravidade e a direção relativa ao alvo. O motor principal acelera acima de 0,5 e freia abaixo disso. O lateral corrige a direção.</p>
<p>Arraste o fundo para girar o campo. Para alvos próximos à borda esquerda, as sondas partem da direita. O núcleo é atravessável. As linhas pontilhadas mostram o restante da manobra.</p>
<p>O gráfico mostra a distância mínima ao alvo. Quanto mais baixa a linha, melhor a aproximação. O consumo é proporcional ao impulso acumulado. O algoritmo ajusta pesos e vieses de uma rede de arquitetura fixa e favorece aproximações precisas com baixo consumo. O ciclo recomeça após 100 gerações.</p>
</details>
</div>
</div>
<div className={"controls"}>
<div className={"title"}><strong>Laboratório de evolução</strong><small>Distância mínima ao alvo</small></div>
<button id={"play"} aria-label={"Pausar animação"}>Ⅱ</button>
<div className={"steps"}><button id={"prev"} aria-label={"Geração anterior"}>−</button><div className={"track"}><input aria-label={"Geração"} type={"range"} min={"1"} max={"100"} value={"25"} id={"generation"} /></div><button id={"next"} aria-label={"Próxima geração"}>+</button></div>
<div className={"readout"}><small>Geração</small><output htmlFor={"generation"}>025</output> / 100</div>
</div>
<section className={"system"} aria-labelledby={"projects-title"} inert={true}>
<h2 id={"projects-title"}>Projetos<em>.</em></h2>
<div className={"map"}>
<div className={"orbit neural"}><button className={"world"} aria-controls={"project-1"} aria-expanded={"false"}><i></i><span>Neuroevolução<br />com NEAT</span></button></div>
<div className={"orbit water"}><button className={"world"} aria-controls={"project-2"} aria-expanded={"false"}><i></i><span>Perdas de água<br />no Nordeste</span></button></div>
<div className={"orbit city"}><button className={"world"} aria-controls={"project-3"} aria-expanded={"false"}><i></i><span>Imóveis em<br />Petrolina</span></button></div>
<div className={"orbit discord"}><button className={"world"} aria-controls={"project-4"} aria-expanded={"false"}><i></i><span>Bot de vendas<br />para Discord</span></button></div>
</div>
<p>Selecione um planeta para explorar o projeto.</p>
<section hidden={true} className={"project"} id={"project-1"} aria-labelledby={"title-1"}><button>Voltar ao sistema solar</button><small>Python · Pygame · NEAT-Python</small><h3 id={"title-1"}>Neuroevolução com NEAT</h3>
<button className={"preview"} aria-label={"Ampliar imagem"}><img src={"assets/imagem-2.png"} alt={"Treinamento de agentes no Pygame com NEAT"} /></button>

<p>Como um agente aprende a desviar de obstáculos? Usei Python e Pygame para testar redes neurais em um jogo. A cada geração, as redes com melhor desempenho dão origem a novas variações.</p>
<div className={"project-links"}><a href={"https://github.com/Davi-CGomes/flappy-bird-neat"}>Ver código no GitHub</a></div>
</section>
<section hidden={true} className={"project"} id={"project-2"} aria-labelledby={"title-2"}><button>Voltar ao sistema solar</button><small>Python · Scikit-learn · Docker</small><h3 id={"title-2"}>Perdas de água no Nordeste</h3>
<button className={"preview"} aria-label={"Ampliar imagem"}><img src={"assets/imagem-3.png"} alt={"Erro e previsões dos modelos em 292 municípios"} /></button>
<p>Investigamos as perdas na distribuição de água em 1.458 municípios. Cuidei da coleta e da auditoria dos dados do SINISA e comparei os modelos com testes estatísticos. O Random Forest obteve o menor erro, com R² de 0,52 no conjunto de teste.</p><a href={"https://github.com/alanHsiqueira/ml_projeto_av2_facape"}>Ver estudo no GitHub</a></section>
<section hidden={true} className={"project"} id={"project-3"} aria-labelledby={"title-3"}><button>Voltar ao sistema solar</button><small>Python · BeautifulSoup · Requests</small><h3 id={"title-3"}>Imóveis em Petrolina</h3>
<button className={"preview"} aria-label={"Ampliar imagem"}><img src={"assets/imagem-4.png"} alt={"Preço mediano por bairro em Petrolina"} /></button>
<p>Usei Python, Requests e BeautifulSoup para coletar dados de imóveis em Petrolina e investigar como as características dos anúncios se relacionam com os preços.</p><a href={"https://github.com/Davi-CGomes/analise-imoveis-petrolina"}>Ver análise no GitHub</a></section>
<section hidden={true} className={"project"} id={"project-4"} aria-labelledby={"title-4"}>
<button>Voltar ao sistema solar</button>
<small>Node.js · Express · SQLite</small>
<h3 id={"title-4"}>Bot de vendas para Discord</h3>
<figure className={"bot-flow"} role={"img"} aria-label={"Pedido no Discord com confirmação automática via Pix ou manual pelo PayPal e envio por mensagem privada"}>
<b>Pedido no Discord</b>
<div>Pix · R$<span>Webhook do Mercado Pago</span></div>
<div>PayPal · US$<span>Revisão manual</span></div>
<b>Link por mensagem privada</b>
</figure>
<p>Criei um bot bilíngue que vende um produto digital no Discord. Após a confirmação do pagamento, ele envia o link de download por mensagem privada.</p>
<p>No canal em português, o bot gera uma cobrança Pix em reais. No canal em inglês, o comprador paga em dólares pelo PayPal e um responsável confirma o pagamento.</p>
<details><summary>Como validei os pagamentos?</summary>
<p>Quando o Mercado Pago envia um webhook, o servidor Express consulta a API e confere o status e o valor do Pix antes de liberar o pedido.</p>
<p>Para o PayPal, criei uma fila de revisão em um canal privado. O bot verifica a permissão de quem aprova ou rejeita cada pedido.</p>
<p>Registrei os pedidos no SQLite para que cada compra passe de pendente a paga uma única vez. Assim, notificações repetidas e cliques duplicados não geram uma segunda entrega.</p>
</details>
</section>


</section>
<section className={"system galaxy"} aria-labelledby={"career"} inert={true}>
<h2 id={"career"}>Experiência<em>.</em></h2>
<div className={"map"}>
<canvas id={"dust"} aria-hidden={"true"}></canvas>
<div className={"orbit current"}><button className={"world"} aria-expanded={"false"} aria-controls={"autocenter"}><i></i><span>Autocenter APP</span></button></div>
<div className={"orbit first"}><button className={"world"} aria-expanded={"false"} aria-controls={"inova"}><i></i><span>Inova Tech Jr.</span></button></div>
</div>
<p>Selecione uma estrela para conhecer minha atuação.</p>
<section className={"project"} id={"autocenter"} hidden={true} aria-labelledby={"job-one"}>
<button>Voltar à galáxia</button>
<small>Set 2026 – atual · Petrolina, PE</small>
<h3 id={"job-one"}>Autocenter APP</h3>
<b>Desenvolvedor full stack</b>
<p>Desenvolvo funcionalidades para um sistema de gestão de oficinas. Integrei a interface em Next.js aos serviços em NestJS para importar compras por XML, gerenciar cotações e emitir documentos fiscais.</p>
<p>Também participei da criação de um assistente que combina regras de compatibilidade e Gemini para encontrar autopeças conforme o veículo, o motor e o ano.</p>
</section>
<section className={"project"} id={"inova"} hidden={true} aria-labelledby={"job-two"}>
<button>Voltar à galáxia</button>
<small>Ago – dez 2024 · Petrolina, PE</small>
<h3 id={"job-two"}>Inova Tech Jr.</h3>
<b>Desenvolvedor backend</b>
<p>Desenvolvi uma aplicação em Java e Spring Boot para consultar a Tabela FIPE. A pesquisa permite filtrar veículos por categoria, marca, modelo e ano.</p>
<p>Integrei APIs REST e tratei os dados recebidos para apresentar os resultados de forma organizada.</p>
</section>
</section>
</div>
<span id={"projetos"}></span>
<span id={"experiencia"}></span>
</section>
</main>)
}

function Footer() {
  return (<><footer id={"contato"}><a href={"mailto:davi_cgomes@hotmail.com"}>davi_cgomes@hotmail.com</a><nav><a href={"https://github.com/Davi-CGomes"}>GitHub</a><a href={"https://linkedin.com/in/davicgomes"}>LinkedIn</a></nav></footer></>)
}

export default function Portfolio() {
  return (<><Header /><OrbitalExperience /><Footer /></>)
}
