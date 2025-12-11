package com.jobassistant.coach.util;

import com.jobassistant.coach.exception.FileStorageException;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

@Component
@Slf4j
public class DocumentParser {
    
    /**
     * Extract text from PDF file
     */
    public String extractTextFromPdf(File file) {
        try (PDDocument document = PDDocument.load(file)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            log.info("Successfully extracted text from PDF: {} ({} pages)", file.getName(), document.getNumberOfPages());
            return text;
        } catch (IOException e) {
            log.error("Error extracting text from PDF: {}", file.getName(), e);
            throw new FileStorageException("Failed to extract text from PDF", e);
        }
    }
    
    /**
     * Extract text from DOCX file
     */
    public String extractTextFromDocx(File file) {
        try (FileInputStream fis = new FileInputStream(file);
             XWPFDocument document = new XWPFDocument(fis)) {
            
            StringBuilder text = new StringBuilder();
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                text.append(paragraph.getText()).append("\n");
            }
            
            log.info("Successfully extracted text from DOCX: {}", file.getName());
            return text.toString();
        } catch (IOException e) {
            log.error("Error extracting text from DOCX: {}", file.getName(), e);
            throw new FileStorageException("Failed to extract text from DOCX", e);
        }
    }
    
    /**
     * Extract text from DOC file (legacy format)
     */
    public String extractTextFromDoc(File file) {
        try (FileInputStream fis = new FileInputStream(file);
             org.apache.poi.hwpf.HWPFDocument document = new org.apache.poi.hwpf.HWPFDocument(fis)) {
            
            String text = document.getDocumentText();
            log.info("Successfully extracted text from DOC: {}", file.getName());
            return text;
        } catch (IOException e) {
            log.error("Error extracting text from DOC: {}", file.getName(), e);
            throw new FileStorageException("Failed to extract text from DOC", e);
        }
    }
    
    /**
     * Extract text based on file type
     */
    public String extractText(File file, String fileType) {
        if (fileType == null) {
            throw new IllegalArgumentException("File type cannot be null");
        }
        
        String lowerFileType = fileType.toLowerCase();
        
        if (lowerFileType.contains("pdf")) {
            return extractTextFromPdf(file);
        } else if (lowerFileType.contains("wordprocessingml") || 
                   lowerFileType.contains("docx") || 
                   file.getName().endsWith(".docx")) {
            return extractTextFromDocx(file);
        } else if (lowerFileType.contains("msword") || 
                   lowerFileType.contains("doc") || 
                   file.getName().endsWith(".doc")) {
            return extractTextFromDoc(file);
        } else {
            throw new FileStorageException("Unsupported file type: " + fileType);
        }
    }
}
