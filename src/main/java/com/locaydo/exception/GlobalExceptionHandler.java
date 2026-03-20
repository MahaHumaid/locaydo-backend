package com.locaydo.exception;

import com.locaydo.dto.MessageResponse;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<MessageResponse> runtime(RuntimeException ex) {
        return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<MessageResponse> badCreds(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new MessageResponse("البريد الإلكتروني أو كلمة المرور غير صحيحة"));
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<MessageResponse> disabled(DisabledException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new MessageResponse("البريد الإلكتروني أو كلمة المرور غير صحيحة"));
    }

    @ExceptionHandler(LockedException.class)
    public ResponseEntity<MessageResponse> locked(LockedException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new MessageResponse("البريد الإلكتروني أو كلمة المرور غير صحيحة"));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<MessageResponse> notReadable(HttpMessageNotReadableException ex) {
        return ResponseEntity.badRequest()
                .body(new MessageResponse("بيانات غير صالحة. تأكد من صحة المدخلات."));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<MessageResponse> validation(MethodArgumentNotValidException ex) {
        // Return first error as a simple message string (not a map)
        String firstError = ex.getBindingResult().getAllErrors().stream()
                .map(e -> {
                    if (e instanceof FieldError fe) {
                        return switch (fe.getField()) {
                            case "name"          -> "اسم المنتج مطلوب";
                            case "description"   -> "وصف المنتج مطلوب";
                            case "price"         -> "السعر مطلوب ويجب أن يكون 0 أو أكثر";
                            case "category"      -> "القسم مطلوب";
                            case "condition"     -> "حالة المنتج مطلوبة";
                            case "paymentMethod" -> "طريقة الدفع مطلوبة";
                            case "location"      -> "الموقع مطلوب";
                            case "username"      -> "اسم المستخدم مطلوب (3-50 حرف)";
                            case "email"         -> "البريد الإلكتروني غير صالح";
                            case "password"      -> "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
                            case "fullName"      -> "الاسم الكامل مطلوب";
                            case "contactNumber" -> "رقم الهاتف مطلوب";
                            default              -> fe.getField() + ": " + e.getDefaultMessage();
                        };
                    }
                    return e.getDefaultMessage();
                })
                .findFirst().orElse("بيانات غير صحيحة");
        return ResponseEntity.badRequest().body(new MessageResponse(firstError));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<MessageResponse> generic(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new MessageResponse("حدث خطأ. حاول مجدداً."));
    }
}
