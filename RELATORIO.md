# Relatório do Projeto - GameZone

**Nome do Aluno:** [Seu Nome Aqui]
**Curso:** [Seu Curso]
**Disciplina:** Desenvolvimento Web (HTML, CSS, JS)
**Data:** 03/12/2025

---

## 1. Introdução

O tema escolhido para esta atividade avaliativa foi o **Tema 5: Site dedicado a jogos eletrônicos**. O objetivo foi desenvolver um portal web chamado "GameZone", focado em apresentar notícias, reviews e downloads de jogos, com um design moderno e atraente para o público gamer.

## 2. Estrutura do Projeto (HTML)

O projeto foi estruturado em três páginas principais para garantir uma navegação clara e organizada:

1.  **index.html (Home):** Página inicial que serve como vitrine. Contém um cabeçalho fixo, uma seção "Hero" de destaque visual e um grid de últimas notícias.
2.  **games.html (Jogos):** Página dedicada ao catálogo de jogos. Utiliza atributos `data-*` para permitir a filtragem de conteúdo via JavaScript.
3.  **contact.html (Contato):** Página com formulário para interação com o usuário, permitindo envio de sugestões ou suporte.

O código HTML foi desenvolvido seguindo as boas práticas de semântica (uso de `<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`), garantindo acessibilidade e melhor SEO.

## 3. Estilização (CSS)

A identidade visual foi construída com base em uma paleta de cores escura (`#121212`), típica de interfaces de jogos, com acentos em cores neon (Verde `#00ff88` e Roxo `#7000ff`) para criar contraste e hierarquia visual.

Principais técnicas utilizadas:
*   **Flexbox:** Utilizado no cabeçalho e navegação para alinhamento dos elementos.
*   **CSS Grid:** Utilizado nas seções de notícias e catálogo de jogos para criar layouts responsivos e organizados automaticamente.
*   **Variáveis CSS (:root):** Implementadas para facilitar a manutenção e alteração global das cores do tema.
*   **Responsividade:** Media queries foram adicionadas para ajustar o tamanho das fontes e o layout do menu em dispositivos móveis (telas menores que 768px).

## 4. Interatividade (JavaScript)

O JavaScript foi utilizado para adicionar dinamismo e validação ao site, sem o uso de bibliotecas externas:

*   **Validação de Formulário:** A função `validateForm()` impede o envio de dados vazios ou inválidos no formulário de contato.
*   **Filtro de Jogos:** A função `filterGames()` manipula o DOM para exibir ou ocultar cards de jogos com base na categoria selecionada (RPG, FPS, Ação), demonstrando manipulação de classes e estilos.
*   **Simulação de Download:** A função `downloadGame()` interage com o usuário através de `confirm` e `alert` para simular uma ação de download.

## 5. Conclusão

O projeto "GameZone" atende aos requisitos propostos, entregando uma interface funcional, esteticamente agradável e responsiva. A utilização de HTML semântico, CSS moderno e JavaScript puro permitiu criar uma experiência de usuário envolvente, adequada ao tema de jogos eletrônicos.

---
*Este relatório serve como base para a documentação final.*
