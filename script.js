// script.js

/**
 * 1. Estado da Aplicação (Gerenciamento de Estado)
 * Utilizamos um objeto simples para manter o estado da quantidade de produtos.
 * Isso facilita manter a interface e os dados sincronizados.
 */
const state = {
    products: {
        pimpim_caramelo: {
            name: "Pim-Pim de Caramelo",
            quantity: 0,
            price: 5.50
        },
        pimpim_chocolate: {
            name: "Pim-Pim de Chocolate",
            quantity: 0,
            price: 5.50
        },
        pedemoleque: {
            name: "Pé-de-Moleque",
            quantity: 0,
            price: 7.00
        }
    }
};

/**
 * 2. Manipulação do DOM (Event Listeners)
 * Esperamos que o DOM seja carregado antes de ligarmos os eventos.
 */
document.addEventListener('DOMContentLoaded', () => {
    
    // Captura todos os seletores de quantidade na página
    const qtySelectors = document.querySelectorAll('.quantity-selector');
    
    // Configura botões de aumentar/diminuir para cada seletor
    qtySelectors.forEach(selector => {
        const btnMinus = selector.querySelector('.btn-minus');
        const btnPlus = selector.querySelector('.btn-plus');
        const displayQty = selector.querySelector('.qty-display');
        
        // Descobre a qual produto/sabor este seletor pertence
        const flavorContainer = selector.closest('.flavor-option');
        const productCard = selector.closest('.product-card');
        
        let stateKey = '';
        if (flavorContainer) {
            // Se estiver dentro de uma opção de sabor, usa o ID do produto + sabor
            const productId = productCard.getAttribute('data-id');
            const flavorId = flavorContainer.getAttribute('data-flavor');
            stateKey = `${productId}_${flavorId}`; // ex: pimpim_caramelo
        } else {
            // Se não tiver sabor (como o pé de moleque), usa apenas o ID do produto
            stateKey = productCard.getAttribute('data-id');
        }
        
        // Evento: Diminuir quantidade (Regra: sem números negativos)
        btnMinus.addEventListener('click', () => {
            if (state.products[stateKey].quantity > 0) {
                state.products[stateKey].quantity--;
                updateDisplay(displayQty, state.products[stateKey].quantity);
                updateTotalPrice();
            }
        });
        
        // Evento: Aumentar quantidade
        btnPlus.addEventListener('click', () => {
            state.products[stateKey].quantity++;
            updateDisplay(displayQty, state.products[stateKey].quantity);
            updateTotalPrice();
        });
    });

    // Configura o botão de finalizar encomenda (ação principal)
    const btnFinish = document.getElementById('btnFinish');
    btnFinish.addEventListener('click', handleCheckout);
});

/**
 * 3. Funções Auxiliares
 */

// Atualiza visualmente o valor (texto) mostrado no contador da tela
function updateDisplay(element, value) {
    element.textContent = value;
}

// Atualiza o valor total da compra
function updateTotalPrice() {
    let total = 0;
    for (const key in state.products) {
        total += state.products[key].quantity * state.products[key].price;
    }
    
    // Formata o valor para BRL
    const formattedTotal = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    document.getElementById('totalPriceDisplay').textContent = formattedTotal;
}

/**
 * Lógica de Validação e Envio para WhatsApp
 * Acionada ao clicar em "Finalizar Encomenda pelo WhatsApp"
 */
function handleCheckout() {
    // Captura o input do usuário e remove espaços em branco extras (trim)
    const inputName = document.getElementById('customerName');
    const customerName = inputName.value.trim();
    
    // Validação 1: Verificar se o nome está preenchido
    if (!customerName) {
        alert("Por favor, preencha o seu Nome Completo para continuar.");
        inputName.focus(); // Foca no campo vazio para ajudar o usuário
        return; // Interrompe a execução, não envia
    }
    
    // Validação 2: Verificar se pelo menos 1 produto foi selecionado (soma > 0)
    // Reduce itera sobre os produtos somando as quantidades
    const totalItems = Object.values(state.products).reduce((sum, product) => sum + product.quantity, 0);
    
    if (totalItems === 0) {
        alert("Por favor, selecione pelo menos um produto para encomendar.");
        return; // Interrompe a execução
    }
    
    // 4. Construção e Formatação da Mensagem
    // Inicializa um Array com as linhas base do texto
    let messageLines = [
        "Encomenda Realizada",
        `Cliente: ${customerName}`,
        "Pedidos:"
    ];
    
    let totalValue = 0;

    // Itera sobre as chaves do objeto de produtos
    for (const key in state.products) {
        const product = state.products[key];
        
        // Adiciona à mensagem apenas produtos que tenham quantidade selecionada
        if (product.quantity > 0) {
            // Adiciona a linha no exato formato: x[N] de [Nome do Produto]
            messageLines.push(`x${product.quantity} de ${product.name}`);
            totalValue += product.quantity * product.price;
        }
    }
    
    // Adiciona o valor total formatado
    const formattedTotal = totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    messageLines.push("");
    messageLines.push(`Total da Compra: ${formattedTotal}`);

    // Junta todas as linhas com o caractere de quebra de linha puro (\n)
    const finalMessage = messageLines.join('\n');
    
    // 5. Integração com WhatsApp
    // O encodeURIComponent codifica a string final para formato válido de URL 
    // Ex: transforma ' ' (espaço) em %20 e '\n' em %0A
    const encodedMessage = encodeURIComponent(finalMessage);
    
    // Número de teste do vendedor (sem +, espaços ou traços)
    const phoneNumber = "5549998136845";
    
    // Monta a URL de redirecionamento para a API do WhatsApp
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`;
    
    // Redireciona o navegador do usuário, abrindo o app do WhatsApp ou a versão web
    window.location.href = whatsappUrl;
}