// Rembit · splash
// Quem já entrou neste telemóvel vê o logótipo enquanto o Firebase confirma a sessão.
// Quem nunca entrou vê logo o ecrã de entrada.
// Ficheiro à parte (e não <script> dentro do HTML) para a Content-Security-Policy não precisar de permitir código inline.
(function(){var on=false;try{on=localStorage.getItem('rembit-signed')==='1'}catch(e){}
if(!on){document.getElementById('gWait').hidden=true;document.getElementById('gLogin').hidden=false}})();
