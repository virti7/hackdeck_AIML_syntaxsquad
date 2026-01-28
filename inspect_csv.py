import pandas as pd
try:
    df = pd.read_csv('backend/crime_dataset_india.csv', nrows=2)
    print("COLUMNS:", list(df.columns))
    print("SAMPLE:", df.iloc[0].to_dict())
except Exception as e:
    print(e)
