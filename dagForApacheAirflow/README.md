# Machine Milling ML Pipeline

Pipeline สำหรับเตรียมข้อมูล AI4I 2020 และฝึก MLP เพื่อจำแนก `Failure_Type` โดยใช้ Apache Airflow, MySQL และ MLflow

## ไฟล์หลัก

- [machine_milling_pipeline.py](machine_milling_pipeline.py): DAG สำหรับโหลดข้อมูล เตรียมข้อมูล สร้างรายงาน เรียกเทรน และบันทึกโมเดลเข้า MLflow
- [ml_script/mlp_training.py](ml_script/mlp_training.py): แบ่งข้อมูล ทำ scaling และ SMOTE ฝึกโมเดล และประเมินผล

## ลำดับการทำงาน

DAG ชื่อ `ml_pipeline` ทำงานทุกวันเวลา 01:00 น. ตามเขตเวลา `Asia/Bangkok` และตั้ง `catchup=False`

| Task | การทำงาน | ผลลัพธ์ |
| --- | --- | --- |
| `extract_and_load` | โหลด `ai4i2020.csv` ผ่าน KaggleHub | `raw.predictive_maintenance` |
| `clean_to_presentation` | ลบแถวที่มีค่าว่างและแถวซ้ำ ลบ `UDI` และปรับชื่อคอลัมน์ | `presentation.cleaned_maintenance` |
| `transform_to_prediction` | สร้าง features และ target แล้วตัดคอลัมน์ที่ทำให้เกิด target leakage | `prediction.model_dataset` |
| `data_quality_report` | สร้างรายงานก่อนทำความสะอาดและหลัง transform | โฟลเดอร์ `reports/before` และ `reports/after` |
| `train_mlp_model` | เรียก `mlp_training.py` | scaler, โมเดล และผลประเมิน |
| `log_model_to_mlflow` | รวม scaler กับโมเดลเป็น sklearn Pipeline แล้วบันทึก metrics และ artifacts | โมเดล `PredictiveMaintenanceMLP` ใน MLflow |

## Features และ target

ขั้นตอน transform ลบ `Product_ID`, แปลง `Type` เป็น `L=0`, `M=1`, `H=2` และสร้าง features เพิ่มเติม:

- `Power = Torque_Nm * Rotational_speed_rpm` ตามสูตรที่ใช้ในโค้ด
- `Temp_diff = Process_temperature_K - Air_temperature_K`

`Failure_Type` ถูกกำหนดตามตารางนี้:

| ค่า | เงื่อนไข |
| --- | --- |
| 0 | ไม่มี failure flag ด้านล่างเป็น 1 |
| 1 | `TWF = 1` |
| 2 | `HDF = 1` |
| 3 | `PWF = 1` |
| 4 | `OSF = 1` |
| 5 | `RNF = 1` |

หากแถวเดียวมีหลาย flags เงื่อนไขที่กำหนดทีหลังจะทับค่าก่อนหน้า เช่น `RNF` มีลำดับความสำคัญสูงสุด โค้ดไม่ใช้ `Machine_failure`, `TWF`, `HDF`, `PWF`, `OSF`, `RNF` หรือ target เป็น input features

## การแบ่งข้อมูลและ SMOTE

`model_dataset` เก็บข้อมูลทุกแถวหลัง transform โดยยังไม่ทำ scaling หรือ SMOTE การเตรียมข้อมูลสำหรับเทรนเกิดใน `mlp_training.py` ตามลำดับ:

1. แบ่งข้อมูลเป็น train 80%, validation 10% และ test 10% โดยใช้ stratified split และ `random_state=42` ทั้งสองครั้ง
2. ใช้ `StandardScaler.fit_transform()` กับ train และใช้ scaler เดียวกัน `transform()` validation/test โดย scaler ครอบคลุมทุก input feature รวม `Type`
3. ทำ `SMOTE(k_neighbors=3, random_state=42)` เฉพาะ train ที่ scale แล้ว
4. ฝึก MLP ด้วย train หลัง SMOTE
5. ประเมิน validation และ test ที่ไม่มีข้อมูลสังเคราะห์เพิ่มเข้ามา

สัดส่วน 80/10/10 เป็นสัดส่วนก่อน SMOTE จำนวนแถว train จะเพิ่มขึ้นหลัง resampling ส่วน validation/test คงจำนวนแถวและสัดส่วนคลาสจากการแบ่งเดิมไว้ ชุดที่แบ่งและข้อมูลหลัง SMOTE อยู่ในหน่วยความจำ ไม่ได้เขียนกลับลงฐานข้อมูล

การแบ่งเพียงครั้งเดียวก่อน SMOTE ป้องกันข้อมูลสังเคราะห์จาก train ปะปนในชุดประเมิน และการ fit scaler เฉพาะ train ป้องกันการนำสถิติจาก validation/test มาใช้เตรียมข้อมูลฝึก

แต่ละคลาสที่ต้องเพิ่มข้อมูลด้วย SMOTE ต้องมีอย่างน้อย 4 ตัวอย่างใน train สำหรับ `k_neighbors=3` และข้อมูลแต่ละคลาสต้องเพียงพอสำหรับ stratified split ทั้งสองครั้ง

## การตั้งค่าก่อนรัน

โค้ดปัจจุบันใช้ path แบบ Linux และเรียกสคริปต์ฝึกผ่าน `python3` ให้ตั้งค่าบนเครื่องที่รัน Airflow ดังนี้:

1. เตรียม MySQL schemas `raw`, `presentation` และ `prediction` พร้อมสิทธิ์อ่านและเขียนตาราง
2. ปรับ `RAW_CONN`, `PRESENTATION_CONN`, `PREDICTION_CONN` ใน DAG และ `DB_URI` ในสคริปต์ฝึก ให้เชื่อมต่อฐานข้อมูลที่ต้องการ โดย `DB_URI` ต้องชี้ฐานเดียวกับ `PREDICTION_CONN`
3. ตรวจค่าการเข้าถึง Kaggle ใน `extract_and_load()` ซึ่งปัจจุบันกำหนด `KAGGLE_USERNAME` และ `KAGGLE_KEY` ภายในฟังก์ชัน
4. วาง DAG และโฟลเดอร์ `ml_script` ใน Airflow DAG folder แล้วปรับ `ML_SCRIPT` ให้ตรงกับตำแหน่งจริง
5. ตั้ง `OUTPUT_DIR` ให้ตรงกันทั้งสองไฟล์ และให้ Airflow worker เขียนโฟลเดอร์นี้กับ `FINAL_REPORT_DIR` ได้
6. เตรียม MLflow tracking server แล้วตั้ง `MLFLOW_TRACKING_URI` ให้ worker เข้าถึงได้ ค่าในโค้ดคือ `http://127.0.0.1:5000` และ experiment คือ `mlp_training_pipeline`

แพ็กเกจที่โค้ดนำเข้า ได้แก่ `apache-airflow`, `pendulum`, `kagglehub` (พร้อม pandas dataset adapter), `pandas`, `numpy`, `SQLAlchemy`, `PyMySQL`, `scikit-learn`, `imbalanced-learn`, `joblib`, `matplotlib`, `seaborn` และ `mlflow` โดย environment ของ `python3` ที่ worker เรียกต้องมี dependencies สำหรับสคริปต์ฝึกด้วย โฟลเดอร์นี้ยังไม่มีไฟล์กำหนดเวอร์ชัน dependencies

## วิธีรัน

### รันทั้ง pipeline

หลังตั้งค่าและโหลด DAG สำเร็จ ให้เปิด Airflow UI เลือก `ml_pipeline` แล้วสั่ง Trigger DAG ตรวจสถานะและ logs ของทั้ง 6 tasks ตามลำดับ

**หลังเปลี่ยนมาใช้ SMOTE เฉพาะ train ต้องรัน `transform_to_prediction` ใหม่ก่อนเทรน** เพื่อแทนที่ `model_dataset` เดิมที่อาจมีข้อมูลผ่าน SMOTE/scaling อยู่แล้ว หากยังไม่มีข้อมูลต้นทาง ให้รัน DAG ตั้งแต่ task แรก

### รันเฉพาะการฝึก

เมื่อ `prediction.model_dataset` เป็นข้อมูลหลัง transform ที่ยังไม่ผ่าน scaling/SMOTE แล้ว สามารถเรียกจาก project root ได้:

```bash
python3 dagForApacheAirflow/ml_script/mlp_training.py
```

การเรียกสคริปต์นี้จะสร้างโมเดลและผลประเมินตาม `OUTPUT_DIR` แต่ไม่เรียก task สร้างรายงานข้อมูลหรือบันทึกเข้า MLflow

## โมเดลและผลลัพธ์

MLP ใช้ hidden layers `(100, 50, 25)`, `learning_rate_init=0.001`, `max_iter=200` และ `random_state=42` โค้ดใช้ validation เพื่อรายงาน metrics หลังฝึก โดยยังไม่มีขั้นตอนปรับ hyperparameters ด้วย validation

ไฟล์ภายใต้ `OUTPUT_DIR` (ค่าเริ่มต้น `/home/banana/airflow_project/mlp_model`):

```text
model/
  scaler.pkl
  mlp_model.pkl
result/
  metrics.json
  classification_report.json
  confusion_matrix.csv
```

`metrics.json` แยกผล `validation` และ `test` ประกอบด้วย accuracy, weighted F1, weighted precision, weighted recall และ log loss ส่วน classification report และ confusion matrix มาจาก test

รายงานใน `FINAL_REPORT_DIR` (ค่าเริ่มต้น `/home/banana/airflow_project/reports`) เปรียบเทียบข้อมูล raw กับข้อมูลหลัง transform **ก่อน scaling และ SMOTE** กราฟ `before/class_balance.png` ใช้ `Machine_failure` ส่วน `after/class_balance.png` ใช้ `Failure_Type` และ `after/feature_boxplot.png` แสดง features ที่ยังไม่ scale

โมเดลที่ลงทะเบียนใน MLflow รวม scaler ไว้แล้ว เวลาใช้ทำนายให้ส่ง features หลัง transform ตามชื่อและลำดับเดิม โดยยังไม่ scale และไม่ต้องทำ SMOTE ส่วนการโหลด `mlp_model.pkl` โดยตรงต้องใช้ `scaler.pkl` transform input ก่อน
