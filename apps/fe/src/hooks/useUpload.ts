import { useMutation } from "@tanstack/react-query"

export const uploadFile = async (
  file: File
): Promise<{ success: boolean; url: string }> => {
  const formData = new FormData()
  formData.append("file", file)

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })

  if (!res.ok) throw new Error("Failed to upload file")

  return res.json()
}

export const useUpload = () => {
  return useMutation({
    mutationFn: uploadFile,
  })
}
