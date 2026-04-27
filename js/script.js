// Trunca um número para uma quantidade fixa de casas decimais (sem arredondar)
function truncar(valor, casas) {
    let fator = Math.pow(10, casas);
    return Math.trunc(valor * fator) / fator;
}

// formata o número para moeda brasileira com 2 casas decimais
function formatar(valor) {
    return truncar(valor, 2).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function calcular() {

    // pega os valores do formulário (ou 0 se estiver vazio)
    let salario = parseFloat(document.getElementById("salario").value) || 0;
    let dependentes = parseInt(document.getElementById("dependentes").value) || 0;
    let pensao = parseFloat(document.getElementById("pensao").value) || 0;

    // Validação: salário obrigatório
    if (!salario) {
        alert("Digite o salário!");
        return;
    }

    // Limite de dependentes
    if (dependentes > 5) {
        dependentes = 5;
        alert("Máximo de 5 dependentes!");
    }

    // Limite de pensão (37% do salário)
    let pensaoMax = salario * 0.37;
    if (pensao > pensaoMax) {
        pensao = pensaoMax;
        alert("Pensão limitada a 37% do salário!");
    }

    let inss = 0;

    // cálculo do INSS por faixa salarial
    if (salario <= 1621.00) {
        inss = salario * 0.075;
    } else if (salario <= 2902.84) {
        inss = (salario * 0.09) - 24.32;
    } else if (salario <= 4354.27) {
        inss = (salario * 0.12) - 111.40;
    } else {
        inss = (salario * 0.14) - 198.49;
    }

    // dedução por dependentes
    let deducaoDependentes = dependentes * 189.59;

    // base de cálculo do imposto
    let base = salario - inss - deducaoDependentes - pensao;
    if (base < 0) base = 0;

    let imposto = 0;
    let faixa = "";
    let redutor = 0;

    // regra de isenção por salário bruto
    if (salario <= 5000) {
        imposto = 0;
        faixa = "Isento";
    } else {

        // redutor aplicado em faixa específica
        if (salario <= 7350) {
            redutor = 978.62 - (0.133145 * salario);
            if (redutor < 0) redutor = 0;
        }

        // cálculo do IR baseado na base de cálculo
        if (base <= 2428.80) {
            imposto = 0;
            faixa = "Isento";
        } else if (base <= 2826.65) {
            imposto = (base * 0.075) - 182.16;
            faixa = "7,5%";
        } else if (base <= 3751.05) {
            imposto = (base * 0.15) - 394.16;
            faixa = "15%";
        } else if (base <= 4664.68) {
            imposto = (base * 0.225) - 675.49;
            faixa = "22,5%";
        } else {
            imposto = (base * 0.275) - 908.73;
            faixa = "27,5%";
        }

        // aplica o redutor ao imposto
        imposto = imposto - redutor;
        if (imposto < 0) imposto = 0;
    }

    // calculo do salário líquido
    let salarioLiquido = salario - inss - imposto - pensao;

    // soma total (usado para porcentagens do gráfico)
    let total = inss + imposto + pensao + salarioLiquido;

    // mostra os resultados na tela
    document.getElementById("resultado").style.display = "block";
    document.getElementById("resultado").innerHTML = `
    <h3>Resultado</h3>
    <p>Salário Bruto: R$ ${formatar(salario)}</p>
    <p>INSS: R$ ${formatar(inss)}</p>
    <p>Pensão: R$ ${formatar(pensao)}</p>
    <p>Dependentes: ${dependentes}</p>
    <p>Base: R$ ${formatar(base)}</p>
    <p>Redutor: R$ ${formatar(redutor)}</p>
    <p>Faixa: ${faixa}</p>
    <p><strong>Salário Líquido: R$ ${formatar(salarioLiquido)}</strong></p>
    <h2>Imposto: R$ ${formatar(imposto)}</h2>

    <canvas id="grafico" width="300" height="300"></canvas>

<div id="legenda">
    <p><span class="cor inss"></span> INSS - ${truncar((inss / total) * 100, 1)}% (R$ ${formatar(inss)})</p>
    <p><span class="cor imposto"></span> Imposto - ${truncar((imposto / total) * 100, 1)}% (R$ ${formatar(imposto)})</p>
    <p><span class="cor pensao"></span> Pensão - ${truncar((pensao / total) * 100, 1)}% (R$ ${formatar(pensao)})</p>
    <p><span class="cor liquido"></span> Salário Líquido - ${truncar((salarioLiquido / total) * 100, 1)}% (R$ ${formatar(salarioLiquido)})</p>
</div>
    `;

    desenharGrafico(inss, imposto, pensao, salarioLiquido);
}

// Desenha um gráfico de pizza
function desenharGrafico(inss, imposto, pensao, liquido) {

    let canvas = document.getElementById("grafico");
    let ctx = canvas.getContext("2d");

    let total = inss + imposto + pensao + liquido;

    let dados = [inss, imposto, pensao, liquido];
    let cores = ["#ae0001", "#2a623d", "#222f5b", "#eeb939"];

    let inicio = 0;

    // Cria cada fatia do gráfico proporcional ao valor
    for (let i = 0; i < dados.length; i++) {

        let fatia = (dados[i] / total) * 2 * Math.PI;

        ctx.beginPath();
        ctx.moveTo(150, 150);
        ctx.arc(150, 150, 150, inicio, inicio + fatia);
        ctx.fillStyle = cores[i];
        ctx.fill();

        inicio += fatia;
    }
}