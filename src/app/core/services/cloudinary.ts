
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  format: string;
}

@Injectable({
  providedIn: 'root'
})
export class CloudinaryService {

  private cloudName = 'dd1xyq6u';
  private uploadPreset = 'eventify_profile';

  private uploadUrl =
    `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;

  constructor(private http: HttpClient) {}

  uploadProfilePhoto(file: File): Observable<CloudinaryUploadResponse> {
    const formData = new FormData();

    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);

    return this.http.post<CloudinaryUploadResponse>(
      this.uploadUrl,
      formData
    );
  }
}
