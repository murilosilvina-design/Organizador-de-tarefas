const express = require('express');
const fs = require('fs');

const app = express();
const PORTA = 3000;

app.use(express.json());
app.use(express.static('public'));


// POST /tarefas
app.post('/tarefas', (req, res) => {

    const novaTarefa = req.body;

    // Verifica se os campos obrigatórios foram preenchidos
    if (
        !novaTarefa.titulo ||
        !novaTarefa.data ||
        !novaTarefa.categoria ||
        !novaTarefa.prioridade
    ) {
        return res.status(400).json({
            erro: 'Título, data, categoria e prioridade são obrigatórios'
        });
    }


    // Categorias permitidas
    const categoriasValidas = [
        'Estudo',
        'Trabalho',
        'Pessoal',
        'Evento',
        'Outro'
    ];


    // Prioridades permitidas
    const prioridadesValidas = [
        'Alta',
        'Média',
        'Baixa'
    ];


    // Verifica a categoria
    if (!categoriasValidas.includes(novaTarefa.categoria)) {
        return res.status(400).json({
            erro: 'Categoria inválida'
        });
    }


    // Verifica a prioridade
    if (!prioridadesValidas.includes(novaTarefa.prioridade)) {
        return res.status(400).json({
            erro: 'Prioridade inválida'
        });
    }


    // Lê o arquivo JSON
    fs.readFile('tarefas.json', 'utf8', (err, data) => {

        if (err) {
            return res.status(500).json({
                erro: 'Erro ao ler tarefas.json'
            });
        }

        const tarefas = JSON.parse(data);


        // Cria um novo ID
        const novoId = tarefas.length > 0
            ? tarefas[tarefas.length - 1].id + 1
            : 1;


        novaTarefa.id = novoId;
        novaTarefa.concluida = false;


        // Adiciona a tarefa
        tarefas.push(novaTarefa);


        // Salva no JSON
        fs.writeFile(
            'tarefas.json',
            JSON.stringify(tarefas, null, 2),
            err => {

                if (err) {
                    return res.status(500).json({
                        erro: 'Erro ao salvar tarefa'
                    });
                }

                res.status(201).json(novaTarefa);
            }
        );
    });
});


// GET /tarefas
app.get('/tarefas', (req, res) => {

    fs.readFile('tarefas.json', 'utf8', (err, data) => {

        if (err) {
            return res.status(500).json({
                erro: 'Erro ao ler tarefas.json'
            });
        }

        const tarefas = JSON.parse(data);

        res.json(tarefas);
    });
});


// PUT /tarefas/:id
app.put('/tarefas/:id', (req, res) => {

    const id = Number(req.params.id);

    fs.readFile('tarefas.json', 'utf8', (err, data) => {

        if (err) {
            return res.status(500).json({
                erro: 'Erro ao ler tarefas.json'
            });
        }

        const tarefas = JSON.parse(data);

        const tarefa = tarefas.find(tarefa => tarefa.id === id);

        if (!tarefa) {
            return res.status(404).json({
                erro: 'Tarefa não encontrada'
            });
        }

        tarefa.concluida = true;

        fs.writeFile(
            'tarefas.json',
            JSON.stringify(tarefas, null, 2),
            err => {

                if (err) {
                    return res.status(500).json({
                        erro: 'Erro ao salvar tarefas.json'
                    });
                }

                res.json(tarefa);
            }
        );
    });
});


// DELETE /tarefas/:id
app.delete('/tarefas/:id', (req, res) => {

    const id = Number(req.params.id);

    fs.readFile('tarefas.json', 'utf8', (err, data) => {

        if (err) {
            return res.status(500).json({
                erro: 'Erro ao ler tarefas.json'
            });
        }

        let tarefas = JSON.parse(data);

        const tarefaExiste = tarefas.some(
            tarefa => tarefa.id === id
        );

        if (!tarefaExiste) {
            return res.status(404).json({
                erro: 'Tarefa não encontrada'
            });
        }

        tarefas = tarefas.filter(
            tarefa => tarefa.id !== id
        );

        fs.writeFile(
            'tarefas.json',
            JSON.stringify(tarefas, null, 2),
            err => {

                if (err) {
                    return res.status(500).json({
                        erro: 'Erro ao salvar tarefas.json'
                    });
                }

                res.json({
                    mensagem: 'Tarefa excluída com sucesso'
                });
            }
        );
    });
});


// Inicia o servidor
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});