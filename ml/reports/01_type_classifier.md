# Model A — document type classifier

- Features: TF-IDF, character 2–5 grams, first 4000 characters, 20000 features
- Model: logistic regression, class weights balanced, C = 16 (chosen on val: 1: 0.953, 4: 0.961, 16: 0.976, 64: 0.976)
- Final model trained on train + val; **test macro-F1 = 0.992** (target 0.90)
- Export: `server/ml-models/type-classifier.json`, 2.26 MB

## Documents per split

```
split       test  train  val   All
type                              
bank          15     70   15   100
court        105    495  105   705
employment    15     71   15   101
other         31    148   31   210
ownership     16     80   16   112
rental        16     72   15   103
All          198    936  197  1331
```

## Test report

```
              precision    recall  f1-score   support

        bank      1.000     1.000     1.000        15
       court      1.000     1.000     1.000       105
  employment      1.000     1.000     1.000        15
       other      1.000     0.968     0.984        31
   ownership      0.941     1.000     0.970        16
      rental      1.000     1.000     1.000        16

    accuracy                          0.995       198
   macro avg      0.990     0.995     0.992       198
weighted avg      0.995     0.995     0.995       198

```

## Confusion matrix (rows: true, columns: predicted)

```
            bank  court  employment  other  ownership  rental
bank          15      0           0      0          0       0
court          0    105           0      0          0       0
employment     0      0          15      0          0       0
other          0      0           0     30          1       0
ownership      0      0           0      0         16       0
rental         0      0           0      0          0      16
```
