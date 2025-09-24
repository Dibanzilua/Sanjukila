// Carregar produtos ao iniciar a página
document.addEventListener('DOMContentLoaded', function() {
    carregarProdutos();
});

// Manipular o envio do formulário
document.getElementById('produtoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    
    fetch('produtos.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Produto cadastrado com sucesso!');
            document.getElementById('produtoForm').reset();
            carregarProdutos();
        } else {
            alert('Erro ao cadastrar produto: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Erro:', error);
        alert('Erro ao cadastrar produto.');
    });
});

// Função para carregar a lista de produtos
function carregarProdutos() {
    fetch('produtos.php')
    .then(response => response.json())
    .then(data => {
        const produtosList = document.getElementById('produtosList');
        produtosList.innerHTML = '';
        
        if (data.length === 0) {
            produtosList.innerHTML = '<p>Nenhum produto cadastrado.</p>';
            return;
        }
        
        data.forEach(produto => {
            const produtoDiv = document.createElement('div');
            produtoDiv.className = 'produto-item';
            
            const quantidadeClass = produto.quantidade < 10 ? 'estoque-baixo' : '';
            
            produtoDiv.innerHTML = `
                <div class="produto-header">
                    <span class="produto-nome">${produto.nome}</span>
                    <span class="produto-preco">${parseFloat(produto.preco).toFixed(2)} kzs</span>
                </div>
                <div class="produto-quantidade ${quantidadeClass}">Estoque: ${produto.quantidade}</div>
                <div class="produto-descricao">${produto.descricao || 'Sem descrição'}</div>
                <div class="acoes">
                    <button class="btn-editar" onclick="editarProduto(${produto.id})">Editar</button>
                    <button class="btn-excluir" onclick="excluirProduto(${produto.id})">Excluir</button>
                </div>
            `;
            
            produtosList.appendChild(produtoDiv);
        });
    })
    .catch(error => {
        console.error('Erro ao carregar produtos:', error);
    });
}

// Função para editar produto
function editarProduto(id) {
    // Buscar dados do produto no bd
    fetch(`produtos.php?id=${id}`)
    .then(response => response.json())
    .then(produto => {
        // Preencher formulário com dados do produto
        document.getElementById('nome').value = produto.nome;
        document.getElementById('preco').value = produto.preco;
        document.getElementById('quantidade').value = produto.quantidade;
        document.getElementById('descricao').value = produto.descricao;
        
        // Alterar o formulário para modo de edição
        const form = document.getElementById('produtoForm');
        const button = form.querySelector('button');
        
        // Criar campo oculto para o ID do produto
        let idInput = document.getElementById('produtoId');
        if (!idInput) {
            idInput = document.createElement('input');
            idInput.type = 'hidden';
            idInput.id = 'produtoId';
            idInput.name = 'id';
            form.appendChild(idInput);
        }
        idInput.value = id;
        
        // Alterar texto do botão
        button.textContent = 'Atualizar Produto';
        
        // Alterar ação do formulário
        form.onsubmit = function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            
            fetch('produtos.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Produto atualizado com sucesso!');
                    document.getElementById('produtoForm').reset();
                    carregarProdutos();
                    
                    // Restaurar formulário para modo de cadastro
                    button.textContent = 'Cadastrar Produto';
                    if (idInput) idInput.remove();
                    form.onsubmit = document.getElementById('produtoForm').onsubmit;
                } else {
                    alert('Erro ao atualizar produto: ' + data.message);
                }
            })
            .catch(error => {
                console.error('Erro:', error);
                alert('Erro ao atualizar produto.');
            });
        };
    })
    .catch(error => {
        console.error('Erro ao buscar produto:', error);
    });
}

// Função para excluir produto
function excluirProduto(id) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        fetch('produtos.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Produto excluído com sucesso!');
                carregarProdutos();
            } else {
                alert('Erro ao excluir produto: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Erro:', error);
            alert('Erro ao excluir produto.');
        });
    }
}