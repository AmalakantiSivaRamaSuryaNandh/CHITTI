# CHITTI AI Studio

Open AI Studio in either edition. Windows and the browser share one database. For offline generation start Ollama and choose a local chat model in Settings. A cloud default sends generation inputs and the usual CHITTI context to that provider.

1. Fine-tuning trains a rank-4 adapter on the output layer of SmolLM2-135M-Instruct. Test a held-out question after training. Lower training loss alone cannot establish generalization. The experiment leaves your chat model unchanged.
2. Study agent reads open tasks and study topics. Check the suggestions you want to save.
3. Semantic library indexes blank-line-separated notes locally. Run "ollama pull nomic-embed-text" once. Search ranks passages by cosine similarity. Ask with sources sends top passages and the question to your default provider.
4. Performance estimates the next score with ridge regression after five marks. Compare walk-forward mean absolute error with repeating the previous score. Lower error is better.
5. Answer review asks your model to score each criterion from zero to two. Check its reasoning before using feedback.
6. Scan OCR reads English images and scanned PDFs of up to ten pages. Review the extracted text for errors.

## Local tools

Use Python 3.12 with "python -m pip install numpy tokenizers==0.21.4 Pillow pymupdf" and Tesseract with English data on PATH. The server uses Python from PATH or CHITTI_PYTHON. Place tokenizer.json and model.safetensors from HuggingFaceTB/SmolLM2-135M-Instruct in work/smol under the project root. Model weights and Python packages are local dependencies excluded from source control.
