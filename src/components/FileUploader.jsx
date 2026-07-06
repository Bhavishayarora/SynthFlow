export default function FileUploader({onFileSelect}){
    const handleChange=(e)=>{
        const file=e.target.files[0]
        if(file){
            onFileSelect({url:URL.createObjectURL(file),file})
        }
    }

return (
    <input
        type="file"
        accept="audio/*"
        onChange={handleChange}
        className="text-sm text-neutral-300 file:mr-3 file:rounded-md file:border-0 file:bg-orange-500 file:px-3 file:py-1.5 file:text-white file:text-sm file:cursor-pointer cursor-pointer"
    />
    )
}