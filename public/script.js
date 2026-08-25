let tarefas = [];


// ==============================
// CADASTRAR TAREFA
// ==============================

document.getElementById('formTarefa').addEventListener('submit', function(event) {

    event.preventDefault();

    const novaTarefa = {
        titulo: document.getElementById('titulo').value,
        data: document.getElementById('data').value,
        horario: document.getElementById('horario').value,
        categoria: document.getElementById('categoria').value,
        prioridade: document.getElementById('prioridade').value
    };


    fetch('/tarefas', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(novaTarefa)
    })
    .then(response => response.json())
    .then(resultado => {

        console.log('Tarefa criada:', resultado);

        // Limpa o formulário
        document.getElementById('formTarefa').reset();

        // Atualiza a lista
        carregarTarefas();

    })
    .catch(erro => {
        console.error('Erro ao criar tarefa:', erro);
    });

});


// ==============================
// CARREGAR TAREFAS
// ==============================

function carregarTarefas() {

    fetch('/tarefas')
        .then(response => response.json())
        .then(dados => {

            tarefas = dados;

            mostrarTarefas();

        })
        .catch(erro => {
            console.error('Erro ao carregar tarefas:', erro);
        });
}


// Carrega as tarefas ao abrir a página
carregarTarefas();


// ==============================
// MOSTRAR TAREFAS
// ==============================

function mostrarTarefas() {

    const lista = document.getElementById('listaTarefas');

    const filtroStatus =
        document.getElementById('filtroStatus').value;

    const filtroCategoria =
        document.getElementById('filtroCategoria').value;


    // FILTROS

    let tarefasFiltradas = tarefas.filter(tarefa => {

        // Status
        if (
            filtroStatus === 'pendentes' &&
            tarefa.concluida !== false
        ) {
            return false;
        }

        if (
            filtroStatus === 'concluidas' &&
            tarefa.concluida !== true
        ) {
            return false;
        }


        // Categoria
        if (
            filtroCategoria !== 'todas' &&
            tarefa.categoria !== filtroCategoria
        ) {
            return false;
        }


        return true;
    });


    // ORDENA PELA DATA

    tarefasFiltradas.sort((a, b) => {

        const dataA = new Date(
            a.data.split('/').reverse().join('-')
        );

        const dataB = new Date(
            b.data.split('/').reverse().join('-')
        );

        return dataA - dataB;
    });


    // LIMPA A LISTA

    lista.innerHTML = '';


    // MOSTRA AS TAREFAS

    tarefasFiltradas.forEach(tarefa => {

        const card = document.createElement('div');


        // Status

        const status = tarefa.concluida
            ? 'Concluída'
            : 'Pendente';


        // Estilo da tarefa concluída

        const estilo = tarefa.concluida
            ? 'text-decoration: line-through; opacity: 0.6;'
            : '';


        // Prioridade

        let classePrioridade = '';

        if (tarefa.prioridade === 'Alta') {
            classePrioridade = 'alta';
        }

        else if (tarefa.prioridade === 'Média') {
            classePrioridade = 'media';
        }

        else if (tarefa.prioridade === 'Baixa') {
            classePrioridade = 'baixa';
        }


        card.innerHTML = `

            <div style="${estilo}">

                <h2>${tarefa.titulo}</h2>

                <p>
                    Data: ${tarefa.data}
                </p>

                <p>
                    Horário: ${tarefa.horario || 'Não informado'}
                </p>

                <p>
                    Categoria: ${tarefa.categoria}
                </p>

                <p>
                    Prioridade:

                    <span class="prioridade ${classePrioridade}">
                        ${tarefa.prioridade}
                    </span>
                </p>

                <p>
                    Status:
                    <strong>${status}</strong>
                </p>


                ${
                    !tarefa.concluida
                    ?
                    `
                    <button onclick="concluirTarefa(${tarefa.id})">
                        Concluir
                    </button>
                    `
                    :
                    ''
                }


                <button onclick="excluirTarefa(${tarefa.id})">
                    Excluir
                </button>

            </div>

            <hr>
        `;


        lista.appendChild(card);

    });
}


// ==============================
// FILTROS
// ==============================

document
    .getElementById('filtroStatus')
    .addEventListener('change', mostrarTarefas);


document
    .getElementById('filtroCategoria')
    .addEventListener('change', mostrarTarefas);


// ==============================
// CONCLUIR TAREFA
// ==============================

function concluirTarefa(id) {

    fetch(`/tarefas/${id}`, {
        method: 'PUT'
    })

    .then(response => response.json())

    .then(tarefaAtualizada => {

        console.log(
            'Tarefa concluída:',
            tarefaAtualizada
        );


        // Atualiza no Array

        const tarefa = tarefas.find(
            tarefa => tarefa.id === id
        );


        if (tarefa) {
            tarefa.concluida = true;
        }


        // Atualiza a tela

        mostrarTarefas();

    })

    .catch(erro => {

        console.error(
            'Erro ao concluir tarefa:',
            erro
        );

    });
}


// ==============================
// EXCLUIR TAREFA
// ==============================

function excluirTarefa(id) {

    fetch(`/tarefas/${id}`, {
        method: 'DELETE'
    })

    .then(response => response.json())

    .then(resultado => {

        console.log(resultado);


        // Remove do Array

        tarefas = tarefas.filter(
            tarefa => tarefa.id !== id
        );


        // Atualiza a tela

        mostrarTarefas();

    })

    .catch(erro => {

        console.error(
            'Erro ao excluir tarefa:',
            erro
        );

    });
}