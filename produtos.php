<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

include 'config.php';

// Obter produtos
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['id'])) {
        // Buscar um produto específico
        $id = $_GET['id'];
        $stmt = $pdo->prepare("SELECT * FROM produtos WHERE id = ?");
        $stmt->execute([$id]);
        $produto = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($produto) {
            echo json_encode($produto);
        } else {
            echo json_encode(['error' => 'Produto não encontrado']);
        }
    } else {
        // Buscar todos os produtos
        $stmt = $pdo->query("SELECT * FROM produtos ORDER BY id DESC");
        $produtos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($produtos);
    }
    exit;
}

// Adicionar ou atualizar produto
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nome = $_POST['nome'];
    $preco = $_POST['preco'];
    $quantidade = $_POST['quantidade'];
    $descricao = $_POST['descricao'];
    
    if (isset($_POST['id'])) {
        // Atualizar produto existente
        $id = $_POST['id'];
        $stmt = $pdo->prepare("UPDATE produtos SET nome = ?, preco = ?, quantidade = ?, descricao = ? WHERE id = ?");
        
        if ($stmt->execute([$nome, $preco, $quantidade, $descricao, $id])) {
            echo json_encode(['success' => true, 'message' => 'Produto atualizado com sucesso']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao atualizar produto']);
        }
    } else {
        // Inserir novo produto
        $stmt = $pdo->prepare("INSERT INTO produtos (nome, preco, quantidade, descricao) VALUES (?, ?, ?, ?)");
        
        if ($stmt->execute([$nome, $preco, $quantidade, $descricao])) {
            echo json_encode(['success' => true, 'message' => 'Produto cadastrado com sucesso']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erro ao cadastrar produto']);
        }
    }
    exit;
}

// Excluir produto
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'];
    
    $stmt = $pdo->prepare("DELETE FROM produtos WHERE id = ?");
    
    if ($stmt->execute([$id])) {
        echo json_encode(['success' => true, 'message' => 'Produto excluído com sucesso']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Erro ao excluir produto']);
    }
    exit;
}
?>