import pandas as pd
df = pd.read_csv('backend/crime_dataset_india.csv', nrows=1)
for c in df.columns:
    print(c)
