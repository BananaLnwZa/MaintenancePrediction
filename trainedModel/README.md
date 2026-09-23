# Local MLP training

## วิธีรัน

1. รันทุก cell ใน `../preprocessing/dataPreprocessing.ipynb` โดยเริ่มจาก project root หรือโฟลเดอร์ `preprocessing`
2. จาก project root รัน `python trainedModel/MLP.py`

Notebook สร้าง `data/ai4i2020_train.csv` เป็นข้อมูล 90% และ `data/ai4i2020_test.csv` เป็นข้อมูล 10% ที่ยังไม่ scale และไม่ผ่าน SMOTE โดยไฟล์ `ai4i2020_train_resampled.csv` เดิมไม่ได้ใช้งานแล้ว

`MLP.py` แบ่ง training pool อีกครั้งให้ได้ train/validation/test 80/10/10 จากนั้น fit scaler เฉพาะ train และทำ `SMOTE(k_neighbors=3, random_state=42)` เฉพาะ train ที่ scale แล้ว Validation/test ใช้ scaler เดียวกันโดยไม่เพิ่มข้อมูลสังเคราะห์

โมเดลที่บันทึกเลือกจาก epoch ที่ validation log loss ต่ำที่สุด และหยุดเมื่อ loss ไม่ดีขึ้นต่อเนื่อง 20 epochs (สูงสุด 200 epochs)

## ผลการรันล่าสุด

- ข้อมูลเดิม 10,000 แถว: train 8,000, validation 1,000, test 1,000
- หลัง SMOTE: train 46,332 แถว จำนวน 7,722 แถวต่อคลาส
- เลือก epoch 40 และหยุดที่ epoch 60

| Metric | Validation | Test |
| --- | ---: | ---: |
| Accuracy | 0.9740 | 0.9750 |
| Weighted F1 | 0.9773 | 0.9780 |
| Macro F1 | 0.6202 | 0.5975 |
| Log loss | 0.2090 | 0.2110 |

Test มีคลาส 0 จำนวน 965 จาก 1,000 แถว จึงควรดูผลรายคลาสร่วมกับ accuracy โดยคลาส 1 (TWF, 4 ตัวอย่าง) และคลาส 5 (RNF, 2 ตัวอย่าง) มี recall เป็น 0 ในการรันนี้

## ไฟล์ผลลัพธ์

- `mlp_model.pkl` และ `mlp_scaler.pkl`: โมเดลและ scaler ที่ต้องใช้คู่กันกับ features ที่ยังไม่ scale
- `mlp_results.json`: metrics, classification reports, จำนวนข้อมูล และ epoch ที่เลือก
- `mlp_history.json`: accuracy/loss ราย epoch
- `mlp_validation_confusion_matrix.csv` และ `mlp_test_confusion_matrix.csv`: แถวเป็นคลาสจริง คอลัมน์เป็นคลาสที่ทำนาย
- `mlp_training_history.png` และ `mlp_confusion_matrices.png`: กราฟผลการฝึกและประเมิน
- `mlp_training_run.log`: console log จากการรันครั้งนี้

การรันสคริปต์จะเขียนทับโมเดล ผลประเมิน และกราฟในโฟลเดอร์นี้ ส่วน log ต้อง redirect output เองเมื่อต้องการบันทึกการรันใหม่
