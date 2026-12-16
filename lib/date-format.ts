export const formatDate = (date: string) => {
    const newDate = new Date(date);
    const formattedDate = newDate.toLocaleDateString('en-US', {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });
    return formattedDate;
}