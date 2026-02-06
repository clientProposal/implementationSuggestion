export const connectUiAndPdfAnnotationMatch = (annotation, Id) => {
              annotation.setCustomData("matchId", Id);
            }
export const getTextExtractionTools = async (pdf, TextExtractor) => {
              const page = await pdf.getPage(1);
              const rectangle = await page.getCropBox();
              const te = await TextExtractor.create();
              return { page, rectangle, te }
            }
export const createJsonOfApprovalProcess = (originalClause, updatedClause) => `{ "approvals": [{
                "originalClause": "${originalClause}",
                "updatedClause": "${updatedClause}"
              }]}`; 

export const doesCustomDataMatch = async (i, page, Id) => {
              const a = await page.getAnnot(i);
              if (a) {
                const id = await a.getCustomData("matchId");
                return (id === Id) ? a : false;
              }
            }
export const getIdAndComments = annot => {
              return { Id: annot.Id, comment: annot.getContents()}
            }
export const prepareForTextExtraction = async (annotationManager, documentViewer, PDFNet) => {
                const pdf = await documentViewer.getDocument().getPDFDoc();
                const xfdf = await annotationManager.exportAnnotations(Id);
                pdf.lock();
                const fdf_doc = await PDFNet.FDFDoc.createFromXFDF(xfdf);
                await pdf.fdfUpdate(fdf_doc);
                return pdf;
            }