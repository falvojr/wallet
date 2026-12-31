# Formato do JSON

O arquivo gerado por **Exportar carteira JSON** é o único backup do app e pode ser lido por outras ferramentas. O token de cotação e os preços nunca são exportados.

Este arquivo contém os seus valores: guarde em local privado e não coloque em repositórios.

## Exemplo

Carteira inventada, com todos os campos que o app exporta:

```json
{
  "syncedAt": "2026-12-29",
  "emergencyReserve": { "target": 0, "goal": 30000, "items": [{ "id": "Tesouro Selic", "amount": 30000 }] },
  "fixedIncome": { "target": 40, "goal": 0, "items": [{ "id": "CDB Banco", "amount": 20000, "note": "Vence em 2030" }] },
  "brStocks": {
    "target": 25,
    "goal": 0,
    "items": [
      { "id": "WEGE3", "amount": 50, "target": 100 },
      { "id": "ITSA4", "amount": 100, "target": 0 }
    ]
  },
  "brFiis": { "target": 15, "goal": 0, "items": [] },
  "usStocks": { "target": 10, "goal": 0, "items": [{ "id": "MSFT", "amount": 1.5 }] },
  "usReits": { "target": 5, "goal": 0, "items": [] },
  "storeOfValue": { "target": 5, "goal": 0, "items": [{ "id": "BTC", "amount": 0.01 }] },
  "assets": { "target": 0, "goal": 0, "items": [{ "id": "Casa", "amount": 300000 }] },
  "preferences": {
    "order": { "fixedIncome": 1, "emergencyReserve": 2 },
    "chartHidden": { "assets": true },
    "sortCol": "target",
    "sortDir": "desc",
    "recommendedClassCount": 1,
    "recommendedAssetCount": 1,
    "sardineMode": false
  }
}
```

## Raiz

| Campo | Significado |
| --- | --- |
| `syncedAt` | Data da última alteração, `AAAA-MM-DD`. A importação troca pela data do dia |
| Uma chave por classe | As oito classes do exemplo, sempre presentes na exportação |
| `preferences` | Preferências de exibição e de recomendação |

## Classe

| Campo | Significado |
| --- | --- |
| `target` | Meta percentual. Sempre `0` em `emergencyReserve` e `assets`, que ficam fora do rebalanceamento |
| `goal` | Meta em reais. Só tem efeito em `emergencyReserve` |
| `items` | Ativos da classe |

## Ativo

| Campo | Obrigatório | Significado |
| --- | --- | --- |
| `id` | Sim | Ticker ou nome livre |
| `amount` | Sim | Valor em reais em `emergencyReserve`, `fixedIncome`, `assets` e no dinheiro com nome livre em `storeOfValue`. Quantidade nos demais casos |
| `target` | Não | Meta percentual dentro da classe. Sem o campo, a divisão é igual; `0` ignora o ativo |
| `note` | Não | Comentário |

## Preferências

| Campo | Significado |
| --- | --- |
| `order` | Posição de cada classe na aba Metas. Só aparece depois de reordenar |
| `chartHidden` | Classes ocultas no gráfico. Só aparece depois de ocultar alguma |
| `sortCol`, `sortDir` | Ordenação das tabelas: `name`, `amount`, `price`, `change`, `total` ou `target`; `asc` ou `desc`. Só aparecem depois de ordenar |
| `recommendedClassCount`, `recommendedAssetCount` | Quantas classes e quantos ativos recebem o selo `aportar`, de 1 a 10 |
| `sardineMode` | Mostra os valores em reais quando `true` |

## Importação

Basta uma classe com `items` para o arquivo ser aceito. Campos ausentes viram o padrão, campos desconhecidos são descartados e números inválidos ou negativos viram `0`. Em `target` de ativo, o valor inválido é removido.
