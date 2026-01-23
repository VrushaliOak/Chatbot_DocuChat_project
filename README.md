# DocuChat – Document-Based AI Chatbot (RAG)
## DocuChat: A RAG-powered chatbot strictly grounded in your data—if it’s not in your file, it’s not in the answer.
DocuChat is an AI-powered chatbot that allows users to upload documents and ask questions strictly based on the uploaded content.  
It uses **Retrieval Augmented Generation (RAG)** with **Google Gemini** to provide accurate, context-aware, and hallucination-free responses.

## Live Application

🔗 **Public Live App :**  
https://docuchat-knowledge-guardian-313229684878.us-west1.run.app

---

## App Screenshot :
### Chat Interface
<img width="1914" height="965" alt="image" src="https://github.com/user-attachments/assets/c139be50-2d65-4f7d-addb-9ccb34526c81" />

---

##  Project Overview

**DocuChat** is a document-centric AI chatbot built using **Google AI Studio**.

Users can upload documents in the following formats:
- PDF
- TXT
- DOCX

After uploading, users can ask questions, and DocuChat will generate answers **strictly from the uploaded documents only**.

If a user query cannot be answered using the uploaded documents, DocuChat clearly indicates that the information is not available instead of generating an incorrect or fabricated response.
DocuChat also provides response transparency by displaying the document source (file name and page number) along with a confidence score for each answer.


---

## Key Features

-  Upload multiple documents (PDF, TXT, DOCX)
-  Retrieval Augmented Generation (RAG)
-  Answers limited strictly to document content
-  Fast and interactive chat interface
-  Deployed on Google Cloud Run
-  Contextual document retrieval

---

## How DocuChat Works (RAG Pipeline)

1. User uploads documents  
2. Documents are parsed and indexed  
3. Relevant document chunks are retrieved based on the query  
4. Generates an answer using **only retrieved content**

---

## How to Use the Application

1. Open the live app link  
2. Upload one or more documents (PDF / TXT / DOCX)  
3. Wait until the status shows **“RAG System Ready”**  
4. Ask questions related to the uploaded documents  
5. Receive accurate answers based on document content  
