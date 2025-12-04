// Função principal chamada pelo botão "Pesquisar"
async function buscarSerie()
{
    // Coloca o HTML em variáveis constantes
    const nomeSerie = document.getElementById('searchInput').value;
    const statusMsg = document.getElementById('statusMessage');
    const resultsContainer = document.getElementById('results-container');
    const castListUl = document.getElementById('castList');
    const episodesListUl = document.getElementById('episodesList');
    const showHeader = document.getElementById('showHeader');

    // 2. Limpar resultados anteriores e mostrar mensagem de carregamento
    statusMsg.textContent = "Carregando dados da API...";
    statusMsg.className = "loading";
    resultsContainer.style.display = 'none';
    castListUl.innerHTML = '';
    episodesListUl.innerHTML = '';

    // Verificar se entrada está vazia
    if (!nomeSerie) 
    {
        statusMsg.textContent = "Por favor, digite o nome de uma série.";
        statusMsg.className = "error";
        return;
    }

    try
    {
        // Variável recebe a resposta da API sobre a busca
        const respSearch = await fetch(`https://api.tvmaze.com/search/shows?q=${nomeSerie}`);
        
        // Variável para guardar os dados da resposta
        const dadosSearch = await respSearch.json();

        // Se a API retornar uma lista vazia, a série não existe
        if (dadosSearch.length === 0) 
        {
            statusMsg.textContent = "Série não encontrada. Tente outro nome.";
            statusMsg.className = "error";
            return;
        }

        // Se existe, pega o primeiro resultado da busca
        const show = dadosSearch[0].show;
        const showId = show.id; // Guarda o ID do show em uma variável para buscar os próximos dados

        // Monta o HTML do cabeçalho da série
        const imageSrc = show.image ? show.image.medium : 'https://via.placeholder.com/210x295?text=Sem+Imagem'; // Exibe imagem da série se existir
        
        // Limpa a div, insere a imagem e os dados obtidos
        showHeader.innerHTML = `
            <img src="${imageSrc}" alt="${show.name}">
            <div>
                <h2>${show.name}</h2>
                <p><strong>Gêneros:</strong> ${show.genres.join(', ')}</p>
                <p><strong>Nota:</strong> ${show.rating.average || 'N/A'}</p>
                <p><strong>Estreia:</strong> ${show.premiered || 'Desconhecido'}</p>
                <br>
                <div style="font-size: 0.9em; color: #555;">${show.summary || 'Sem resumo disponível.'}</div>
            </div>
        `;

        // Atualiza status e mostra o container de resultados
        statusMsg.textContent = `Série encontrada! Carregando detalhes do ID ${showId}...`;
        resultsContainer.style.display = 'block';


        //Método para buscar o elenco da série
        //Usa o ID da série que foi armazenado anteriormente
        const respCast = await fetch(`https://api.tvmaze.com/shows/${showId}/cast`);
        const castData = await respCast.json();

        // Verifica se a lista está vazia
        if (castData.length === 0) 
        {
            castListUl.innerHTML = '<li>Nenhuma informação de elenco.</li>';
        } 
        
        // Pega os primeiros 10 atores e cria os itens da lista
        else 
        {
            castData.slice(0, 10).forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `<strong>${item.person.name}</strong> <br> <span style="font-size:0.8em; color:#666">como ${item.character.name}</span>`;
                castListUl.appendChild(li);
            });
        }


        // Método para buscar os episódios
        const respEpisodes = await fetch(`https://api.tvmaze.com/shows/${showId}/episodes`);
        const episodesData = await respEpisodes.json();

        // Verifica se tem episódios
        if (episodesData.length === 0) 
        {
            episodesListUl.innerHTML = '<li>Nenhum episódio encontrado.</li>';
        } 
        
        else 
        {
            // Lista todos os episódios
            episodesData.forEach(ep => {
                const li = document.createElement('li');
                // Formata Season e Episode (Ex: S01E05)
                const season = ep.season.toString().padStart(2, '0');
                const number = ep.number.toString().padStart(2, '0');

                li.innerHTML = `<strong>S${season}E${number}</strong>: ${ep.name}`;
                episodesListUl.appendChild(li);
            });
        }

        // Finalização
        statusMsg.textContent = "Dados carregados com sucesso!";
        statusMsg.className = "";

    } 
    
    catch (error) 
    {
        console.error("Erro na requisição:", error);
        statusMsg.textContent = "Erro ao conectar com a API. Verifique o console (F12).";
        statusMsg.className = "error";
    }
}

// Método para usar enter para pesquisar
document.getElementById('searchInput').addEventListener('keypress', function (e) 
{
    if (e.key === 'Enter') 
    {
        buscarSerie();
    }
});